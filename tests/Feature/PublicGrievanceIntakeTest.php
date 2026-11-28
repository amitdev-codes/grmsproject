<?php

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

uses(RefreshDatabase::class);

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

it('requires exactly eight Lesotho phone digits for public contact numbers', function () {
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

    $payload = [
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
    ];

    $this->postJson('/grievances/add', [
        ...$payload,
        'contact_phone' => '+266 123456789',
    ])->assertUnprocessable()
        ->assertJsonValidationErrors(['contact_phone']);

    $this->postJson('/grievances/add', [
        ...$payload,
        'contact_phone' => '+266 12345678',
        'complainant_mobile_phone' => '+266 123456789',
    ])->assertUnprocessable()
        ->assertJsonValidationErrors(['complainant_mobile_phone']);
});
