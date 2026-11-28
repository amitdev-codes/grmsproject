<?php

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

uses(RefreshDatabase::class);

it('resolves a location lookup to a Lesotho district', function () {
    $districtId = DB::table('districts')->insertGetId([
        'ulid' => (string) Str::ulid(),
        'code' => 'LOC-TEST',
        'name' => 'Butha-Buthe',
        'created_at' => now(),
        'updated_at' => now(),
    ]);

    Http::fake([
        'https://nominatim.openstreetmap.org/reverse*' => Http::response([
            'address' => ['county' => 'Butha-Buthe District'],
        ]),
    ]);

    $this->getJson('/grievances/district-from-location?latitude=-29.2&longitude=28.1')
        ->assertOk()
        ->assertJsonPath('data.district_id', $districtId)
        ->assertJsonPath('data.district_name', 'Butha-Buthe');
});

it('requires valid coordinates for a location lookup', function () {
    $this->getJson('/grievances/district-from-location?latitude=91&longitude=0')
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['latitude']);
});
