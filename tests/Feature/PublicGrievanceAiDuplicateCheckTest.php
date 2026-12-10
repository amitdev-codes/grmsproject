<?php

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Modules\Frontend\Services\SimilarGrievanceFinder;
use Modules\Grievance\Datatable\GrievanceDataTable;
use Modules\Grievance\DataTransferObjects\GrievanceIntakeData;
use Modules\Grievance\Interface\GrievanceRepositoryInterface;
use Modules\Grievance\Models\Grievance;
use Modules\Grievance\Models\GrievanceChannel;
use Modules\Grievance\Services\Ai\AiGrievanceCategoryClassificationService;
use Modules\Grievance\Services\Ai\AiSummaryException;
use Modules\Grievance\Services\Ai\Drivers\GeminiDriver;
use Modules\Grievance\Services\GrievanceRegistrationService;

uses(RefreshDatabase::class);

it('requires a category when AI classification is disabled without requiring AI consent', function () {
    config(['grievance.ai.enabled' => false]);

    $this->postJson('/grievances/add', [])
        ->assertUnprocessable()
        ->assertJsonValidationErrors([
            'category_id',
            'complainant_acknowledged',
        ])
        ->assertJsonMissingPath('errors.ai_duplicate_check_consent');
});

it('returns a required active category from AI classification', function () {
    $categoryId = DB::table('grievance_categories')->insertGetId([
        'ulid' => (string) Str::ulid(),
        'code' => 'CLASSIFY-TEST',
        'name_en' => 'Water supply',
        'name_st' => 'Metsi',
        'slug' => 'water-supply-classify-test',
        'is_active' => true,
        'created_at' => now(),
        'updated_at' => now(),
    ]);

    config([
        'grievance.ai.enabled' => true,
        'grievance.ai.provider' => 'openai',
        'services.openai.key' => 'test-key',
        'services.openai.model' => 'test-model',
    ]);

    Http::fake([
        'https://api.openai.com/v1/chat/completions' => Http::response([
            'choices' => [[
                'message' => [
                    'content' => '{"category_index":0}',
                ],
            ]],
        ]),
    ]);

    $classifiedCategoryId = app(AiGrievanceCategoryClassificationService::class)
        ->classify('The village water supply has been interrupted for several days.');

    expect($classifiedCategoryId)->toBe($categoryId);

    $request = Http::recorded()->first()[0];

    expect($request['messages'][0]['content'])
        ->toContain('category_index')
        ->toContain('Water supply')
        ->toContain('village water supply');
});

it('provides an AI category suggestion through the public intake API', function () {
    $categoryId = DB::table('grievance_categories')->insertGetId([
        'ulid' => (string) Str::ulid(),
        'code' => 'CLASSIFY-API-TEST',
        'name_en' => 'Water supply',
        'name_st' => 'Metsi',
        'slug' => 'water-supply-classify-api-test',
        'is_active' => true,
        'created_at' => now(),
        'updated_at' => now(),
    ]);

    config([
        'grievance.ai.enabled' => true,
        'grievance.ai.provider' => 'openai',
        'services.openai.key' => 'test-key',
        'services.openai.model' => 'test-model',
    ]);

    Http::fake([
        'https://api.openai.com/v1/chat/completions' => Http::response([
            'choices' => [[
                'message' => [
                    'content' => '{"category_index":0}',
                ],
            ]],
        ]),
    ]);

    $this->postJson('/grievances/classify-category', [
        'description' => 'The village water supply has been interrupted.',
    ])->assertOk()
        ->assertJson(['category_id' => $categoryId]);
});

it('rejects AI classification that does not select an available category', function () {
    DB::table('grievance_categories')->insert([
        'ulid' => (string) Str::ulid(),
        'code' => 'CLASSIFY-TEST',
        'name_en' => 'Water supply',
        'name_st' => 'Metsi',
        'slug' => 'water-supply-classify-test',
        'is_active' => true,
        'created_at' => now(),
        'updated_at' => now(),
    ]);

    config([
        'grievance.ai.enabled' => true,
        'grievance.ai.provider' => 'openai',
        'services.openai.key' => 'test-key',
        'services.openai.model' => 'test-model',
    ]);

    Http::fake([
        'https://api.openai.com/v1/chat/completions' => Http::response([
            'choices' => [[
                'message' => [
                    'content' => '{"category_index":99}',
                ],
            ]],
        ]),
    ]);

    expect(fn () => app(AiGrievanceCategoryClassificationService::class)
        ->classify('The village water supply has been interrupted for several days.'))
        ->toThrow(AiSummaryException::class);
});

it('uses Gemini to check same-category grievances and returns existing matches', function () {
    $categoryId = DB::table('grievance_categories')->insertGetId([
        'ulid' => (string) Str::ulid(),
        'code' => 'DUP-TEST',
        'name_en' => 'Water supply',
        'name_st' => 'Metsi',
        'slug' => 'water-supply-duplicate-test',
        'is_active' => true,
        'created_at' => now(),
        'updated_at' => now(),
    ]);
    $districtId = DB::table('districts')->insertGetId([
        'ulid' => (string) Str::ulid(),
        'code' => 'DUP-TEST',
        'name' => 'Test District',
        'created_at' => now(),
        'updated_at' => now(),
    ]);
    $channel = GrievanceChannel::create(['code' => 'web', 'name' => 'Web']);
    $candidate = Grievance::create([
        'reference_no' => null,
        'tracking_no' => 'TRK-DUPLICATE-TEST',
        'grievance_category_id' => $categoryId,
        'channel_id' => $channel->id,
        'district_id' => $districtId,
        'description' => 'Water supply has been interrupted in the village.',
        'location_description' => 'Main village water point',
        'status' => 'submitted',
    ]);

    config([
        'grievances.duplicate_check.enabled' => true,
        'grievances.duplicate_check.ai.enabled' => true,
        'services.gemini.key' => 'test-key',
    ]);
    $this->mock(GeminiDriver::class)
        ->shouldReceive('generate')
        ->once()
        ->andReturn('{"matches":[{"ref":0,"confidence":0.95}]}');

    $matches = app(SimilarGrievanceFinder::class)->find([
        'category_id' => $categoryId,
        'district_id' => $districtId,
        'description' => 'Water supply interruption affecting village households.',
        'location_description' => 'Main village water point',
    ], true);

    expect($matches->modelKeys())->toBe([$candidate->id]);
});

it('persists possible duplicate ids with the public grievance record', function () {
    $categoryId = DB::table('grievance_categories')->insertGetId([
        'ulid' => (string) Str::ulid(),
        'code' => 'SAVE-TEST',
        'name_en' => 'Water supply',
        'name_st' => 'Metsi',
        'slug' => 'water-supply-save-duplicate-test',
        'is_active' => true,
        'created_at' => now(),
        'updated_at' => now(),
    ]);
    $channel = GrievanceChannel::create(['code' => 'web', 'name' => 'Web']);
    $repository = Mockery::mock(GrievanceRepositoryInterface::class);
    $repository->shouldReceive('findChannelByCode')->with('web')->andReturn($channel);
    $repository->shouldReceive('nextTrackingNumber')->once()->andReturn('TRK-DUPLICATE-SAVE');
    $repository->shouldReceive('create')
        ->once()
        ->withArgs(fn (array $data) => $data['possible_duplicate_ids'] === [73, 91])
        ->andReturnUsing(fn (array $data) => Grievance::create($data));
    $repository->shouldReceive('recordStatus')->once();

    $service = new GrievanceRegistrationService($repository, Mockery::mock(GrievanceDataTable::class));
    $grievance = $service->submitQuick(new GrievanceIntakeData(
        channel: 'web',
        description: 'The village water supply has been interrupted for several days.',
        categoryId: $categoryId,
        possibleDuplicateIds: [73, 91],
    ));

    expect($grievance->fresh()->possible_duplicate_ids)->toBe([73, 91]);
});
