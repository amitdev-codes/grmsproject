<?php

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Modules\Grievance\Models\Grievance;

uses(RefreshDatabase::class);

it('records a verified complainant satisfaction response for a completed grievance', function () {
    $grievance = satisfactionTestGrievance();
    $resolution = $grievance->resolutions()->create([
        'resolution_text' => '<p>Road repair completed.</p>',
        'approved_at' => now(),
    ]);

    $this->postJson("/api/v1/grievances/{$grievance->tracking_no}/satisfaction", [
        'satisfied' => true,
        'contact' => '+266 5000 1234',
    ])
        ->assertOk()
        ->assertJsonPath('satisfaction', 'satisfied')
        ->assertJsonStructure(['recorded_at']);

    $grievance->refresh();
    expect($grievance->complainant_satisfaction)->toBe('satisfied')
        ->and($grievance->complainant_satisfaction_at)->not->toBeNull()
        ->and($resolution->fresh()->complainant_confirmed_at?->toIso8601String())
        ->toBe($grievance->complainant_satisfaction_at?->toIso8601String());

    $this->getJson('/api/v1/grievances/track?'.http_build_query([
        'ref' => $grievance->tracking_no,
        'contact' => '+266 5000 1234',
    ]))
        ->assertOk()
        ->assertJsonPath('complainant_satisfaction', 'satisfied');
});

it('tracks by either number through the public tracking API', function () {
    $grievance = satisfactionTestGrievance();

    $this->getJson('/api/v1/grievances/track?'.http_build_query([
        'ref' => $grievance->tracking_no,
    ]))
        ->assertOk()
        ->assertJsonPath('tracking_number', $grievance->tracking_no);

    $this->getJson('/api/v1/grievances/track?'.http_build_query([
        'ref' => $grievance->reference_no,
    ]))
        ->assertOk()
        ->assertJsonPath('reference_number', $grievance->reference_no);

    $this->getJson('/api/v1/grievances/track?'.http_build_query([
        'tracking_number' => strtolower($grievance->tracking_no),
        'contact' => '+266 5000 1234',
    ]))
        ->assertOk()
        ->assertJsonPath('tracking_number', $grievance->tracking_no)
        ->assertJsonPath('reference_number', $grievance->reference_no);

    $this->getJson('/api/v1/grievances/track?'.http_build_query([
        'grievance_number' => $grievance->reference_no,
        'contact' => '+266 5000 1234',
    ]))
        ->assertOk()
        ->assertJsonPath('tracking_number', $grievance->tracking_no)
        ->assertJsonPath('reference_number', $grievance->reference_no);
});

it('allows anonymous grievances to be tracked without phone or email', function () {
    $grievance = satisfactionTestGrievance(anonymous: true);

    $this->getJson('/api/v1/grievances/track?'.http_build_query([
        'ref' => $grievance->tracking_no,
    ]))
        ->assertOk()
        ->assertJsonPath('tracking_number', $grievance->tracking_no)
        ->assertJsonPath('reference_number', $grievance->reference_no);
});

it('allows named grievances to be found by the filing email or mobile number', function () {
    $grievance = satisfactionTestGrievance();
    $grievance->update([
        'complainant_phone' => null,
        'complainant_email' => 'complainant@example.test',
        'complainant_mobile_phone' => '+266 5000 1234',
    ]);

    $this->getJson('/api/v1/grievances/track?'.http_build_query([
        'ref' => 'COMPLAINANT@example.test',
    ]))
        ->assertOk()
        ->assertJsonPath('tracking_number', $grievance->tracking_no);

    $this->getJson('/api/v1/grievances/track?'.http_build_query([
        'ref' => '50001234',
    ]))
        ->assertOk()
        ->assertJsonPath('tracking_number', $grievance->tracking_no);
});

it('requires a case number when a filing contact matches multiple grievances', function () {
    $first = satisfactionTestGrievance();
    $first->update(['complainant_email' => 'shared@example.test']);
    $second = satisfactionTestGrievance();
    $second->update(['complainant_email' => 'shared@example.test']);

    $this->getJson('/api/v1/grievances/track?'.http_build_query([
        'ref' => 'shared@example.test',
    ]))->assertNotFound();
});

it('records a not satisfied response and prevents replacing a submitted response', function () {
    $grievance = satisfactionTestGrievance();

    $this->postJson("/api/v1/grievances/{$grievance->tracking_no}/satisfaction", [
        'satisfied' => false,
        'contact' => '+266 5000 1234',
    ])
        ->assertOk()
        ->assertJsonPath('satisfaction', 'not_satisfied');

    $this->postJson("/api/v1/grievances/{$grievance->tracking_no}/satisfaction", [
        'satisfied' => true,
        'contact' => '+266 5000 1234',
    ])->assertUnprocessable();

    expect($grievance->fresh()->complainant_satisfaction)->toBe('not_satisfied');
});

it('requires valid complainant contact details and a completed grievance', function () {
    $grievance = satisfactionTestGrievance();

    $this->postJson("/api/v1/grievances/{$grievance->tracking_no}/satisfaction", [
        'satisfied' => true,
        'contact' => '+266 5999 0000',
    ])->assertUnprocessable();

    $pendingGrievance = satisfactionTestGrievance(status: 'in_progress');
    $this->postJson("/api/v1/grievances/{$pendingGrievance->tracking_no}/satisfaction", [
        'satisfied' => true,
        'contact' => '+266 5000 1234',
    ])->assertUnprocessable();

    expect($grievance->fresh()->complainant_satisfaction)->toBeNull()
        ->and($pendingGrievance->fresh()->complainant_satisfaction)->toBeNull();
});

function satisfactionTestGrievance(string $status = 'resolved', bool $anonymous = false): Grievance
{
    $suffix = strtoupper(Str::random(6));
    $now = now();
    $categoryId = DB::table('grievance_categories')->insertGetId([
        'ulid' => (string) Str::ulid(),
        'code' => 'SAT-'.$suffix,
        'name_en' => 'Satisfaction test',
        'name_st' => 'Teko ya kgotsofalo',
        'slug' => 'satisfaction-test-'.strtolower($suffix),
        'is_active' => true,
        'created_at' => $now,
        'updated_at' => $now,
    ]);
    $channelId = DB::table('grievance_channels')->insertGetId([
        'ulid' => (string) Str::ulid(),
        'code' => 'sat-'.strtolower($suffix),
        'name' => 'Web',
        'is_active' => true,
        'created_at' => $now,
        'updated_at' => $now,
    ]);

    return Grievance::query()->create([
        'tracking_no' => 'TRK-SAT-'.$suffix,
        'reference_no' => 'GRM-SAT-'.$suffix,
        'grievance_category_id' => $categoryId,
        'channel_id' => $channelId,
        'complainant_name' => $anonymous ? null : 'Test complainant',
        'complainant_phone' => $anonymous ? null : '+266 5000 1234',
        'is_anonymous' => $anonymous,
        'description' => 'This is a test grievance for satisfaction acknowledgement.',
        'status' => $status,
    ]);
}
