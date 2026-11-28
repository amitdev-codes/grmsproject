<?php

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

uses(RefreshDatabase::class);

it('transcribes a public audio dictation with Gemini', function () {
    config([
        'services.gemini.key' => 'test-key',
        'services.gemini.model' => 'test-model',
    ]);

    Http::fake([
        'https://generativelanguage.googleapis.com/v1beta/models/test-model:generateContent' => Http::response([
            'candidates' => [[
                'content' => ['parts' => [['text' => 'The road near my home is damaged.']]],
            ]],
        ]),
    ]);

    $this->post('/grievances/transcribe-dictation', [
        'audio' => UploadedFile::fake()->createWithContent('dictation.webm', 'sample audio bytes'),
        'language' => 'Sesotho',
    ], ['Accept' => 'application/json'])
        ->assertOk()
        ->assertJsonPath('transcript', 'The road near my home is damaged.');

    Http::assertSent(fn ($request) => $request->hasHeader('x-goog-api-key', 'test-key')
        && str_contains($request['contents'][0]['parts'][0]['text'], 'Sesotho')
        && isset($request['contents'][0]['parts'][1]['inline_data']['data']));
});

it('requires district and named complainant details when lodging publicly', function () {
    $categoryId = DB::table('grievance_categories')->insertGetId([
        'ulid' => (string) Str::ulid(),
        'code' => 'REQ-TEST',
        'name_en' => 'Road damage',
        'name_st' => 'Tsela e senyehileng',
        'slug' => 'road-damage-required-test',
        'is_active' => true,
        'created_at' => now(),
        'updated_at' => now(),
    ]);
    $districtId = DB::table('districts')->insertGetId([
        'ulid' => (string) Str::ulid(),
        'code' => 'REQ-TEST',
        'name' => 'Maseru',
        'created_at' => now(),
        'updated_at' => now(),
    ]);

    $this->postJson('/grievances/add', [
        'category_id' => $categoryId,
        'district_id' => $districtId,
        'is_anonymous' => false,
        'description' => 'A road near the village has been damaged for months.',
        'is_previously_lodged' => false,
        'informal_resolution_attempted' => false,
        'lodged_with_other_agency' => false,
        'complainant_acknowledged' => true,
        'complainant_signature_date' => now()->toDateString(),
        'contact_email' => 'person@example.com',
    ])->assertUnprocessable()
        ->assertJsonValidationErrors([
            'complainant_title',
            'complainant_first_name',
            'complainant_address',
        ]);
});

it('requires a district for public grievance submissions', function () {
    $categoryId = DB::table('grievance_categories')->insertGetId([
        'ulid' => (string) Str::ulid(),
        'code' => 'DIST-REQ-TEST',
        'name_en' => 'Road damage',
        'name_st' => 'Tsela e senyehileng',
        'slug' => 'road-damage-district-required-test',
        'is_active' => true,
        'created_at' => now(),
        'updated_at' => now(),
    ]);

    $this->postJson('/grievances/add', [
        'category_id' => $categoryId,
        'is_anonymous' => true,
        'description' => 'A road near the village has been damaged for months.',
        'is_previously_lodged' => false,
        'informal_resolution_attempted' => false,
        'lodged_with_other_agency' => false,
        'complainant_acknowledged' => true,
        'complainant_signature_date' => now()->toDateString(),
    ])->assertUnprocessable()
        ->assertJsonValidationErrors(['district_id']);
});

it('rejects invalid Lesotho phone numbers on public grievance submissions', function () {
    $categoryId = DB::table('grievance_categories')->insertGetId([
        'ulid' => (string) Str::ulid(),
        'code' => 'PHONE-TEST',
        'name_en' => 'Road damage',
        'name_st' => 'Tsela e senyehileng',
        'slug' => 'road-damage-phone-test',
        'is_active' => true,
        'created_at' => now(),
        'updated_at' => now(),
    ]);
    $districtId = DB::table('districts')->insertGetId([
        'ulid' => (string) Str::ulid(),
        'code' => 'PHONE-TEST',
        'name' => 'Maseru',
        'created_at' => now(),
        'updated_at' => now(),
    ]);

    $this->postJson('/grievances/add', [
        'category_id' => $categoryId,
        'district_id' => $districtId,
        'is_anonymous' => false,
        'description' => 'A road near the village has been damaged for months.',
        'is_previously_lodged' => false,
        'informal_resolution_attempted' => false,
        'lodged_with_other_agency' => false,
        'complainant_acknowledged' => true,
        'complainant_signature_date' => now()->toDateString(),
        'complainant_title' => 'Ms',
        'complainant_first_name' => 'Test',
        'complainant_address' => 'Maseru',
        'contact_phone' => '+266 12345',
    ])->assertUnprocessable()
        ->assertJsonValidationErrors(['contact_phone']);
});
