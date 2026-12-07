<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Modules\Grievance\DataTransferObjects\GrievanceIntakeData;
use Modules\Master\Database\Seeders\MasterDatabaseSeeder;
use Modules\Master\Models\District;
use Modules\Master\Models\Division;
use Modules\Master\Models\Project;
use Modules\UserManagement\Database\Seeders\UserManagementDatabaseSeeder;

uses(RefreshDatabase::class);

it('derives public grievance division from the selected district', function () {
    $division = Division::create([
        'code' => 'TEST-REGION',
        'name' => 'Test Region',
    ]);
    $district = District::create([
        'code' => 'TEST-DISTRICT',
        'name' => 'Test District',
        'division_id' => $division->id,
    ]);

    $intake = GrievanceIntakeData::fromPublicWebRequest([
        'description' => 'A sufficiently detailed test grievance description.',
        'district_id' => $district->id,
        'division_id' => $division->id + 1,
        'is_anonymous' => true,
    ], []);

    expect($intake->districtId)->toBe($district->id)
        ->and($intake->divisionId)->toBe($division->id);
});

it('seeds region-mapped districts, projects, and ten users for each project role', function () {
    $this->seed([
        MasterDatabaseSeeder::class,
        UserManagementDatabaseSeeder::class,
    ]);

    $liaisons = User::role('Community Liaison Officer')->get();
    $consultants = User::role('RD Consultant')->get();

    expect($liaisons)->toHaveCount(10)
        ->and($consultants)->toHaveCount(10)
        ->and($liaisons->every(fn (User $user) => $user->project_id !== null))->toBeTrue()
        ->and($consultants->every(fn (User $user) => $user->project_id !== null))->toBeTrue()
        ->and($liaisons->pluck('project_id')->unique()->sort()->values()->all())
        ->toBe($consultants->pluck('project_id')->unique()->sort()->values()->all())
        ->and($liaisons->groupBy('project_id')->every(fn ($users) => $users->count() === 2))->toBeTrue()
        ->and($consultants->groupBy('project_id')->every(fn ($users) => $users->count() === 2))->toBeTrue()
        ->and(Project::where('code', 'RD-BE-001')->firstOrFail()->users()->count())->toBe(4)
        ->and(District::where('code', 'BE')->firstOrFail()->division->code)->toBe('NR')
        ->and(District::where('code', 'MS')->firstOrFail()->division->code)->toBe('CR')
        ->and(District::whereNull('division_id')->count())->toBe(0)
        ->and(Project::whereNotNull('project_contract_refrence_no')->count())->toBe(5);
});
