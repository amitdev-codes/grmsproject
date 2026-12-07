<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Modules\Master\Database\Seeders\DistrictSeeder;
use Modules\Master\Database\Seeders\DivisionSeeder;
use Modules\Master\Database\Seeders\ProjectSeeder;
use Modules\Master\Database\Seeders\ProjectTypeSeeder;
use Modules\Master\Models\Project;
use Modules\UserManagement\Database\Seeders\OfficeSeeder;
use Modules\UserManagement\Database\Seeders\PermissionSeeder;
use Modules\UserManagement\Database\Seeders\RoleSeeder;
use Modules\UserManagement\Database\Seeders\UserSeeder;
use Modules\UserManagement\Models\Office;
use Modules\UserManagement\Models\Role;

uses(RefreshDatabase::class);

it('seeds at least 50 workflow projects across all four project type categories', function () {
    $this->seed([
        DivisionSeeder::class,
        DistrictSeeder::class,
        ProjectTypeSeeder::class,
        ProjectSeeder::class,
    ]);

    expect(Project::query()->count())->toBeGreaterThanOrEqual(50);

    $categoryCounts = Project::query()
        ->with('projectType:id,category')
        ->get()
        ->groupBy(fn (Project $project) => $project->projectType->category)
        ->map->count();

    expect($categoryCounts->keys()->sort()->values()->all())->toBe([
        'category1',
        'category2',
        'category3',
        'category4',
    ]);

    $this->seed(ProjectSeeder::class);
    expect(Project::query()->count())->toBeGreaterThanOrEqual(50);
});

it('creates an eligible project employee for each configured project role', function () {
    $this->seed([
        DivisionSeeder::class,
        DistrictSeeder::class,
        ProjectTypeSeeder::class,
        ProjectSeeder::class,
        OfficeSeeder::class,
        PermissionSeeder::class,
        RoleSeeder::class,
        UserSeeder::class,
    ]);

    foreach (Project::query()->with('projectType')->get() as $project) {
        foreach ($project->projectType->assigned_role as $roleCode) {
            $role = Role::query()
                ->where('code', $roleCode)
                ->firstOrFail();

            expect(User::query()
                ->where('project_id', $project->id)
                ->where('district_id', $project->district_id)
                ->where('division_id', $project->division_id)
                ->where('office_id', Office::query()
                    ->where('code', $project->projectType->office)
                    ->value('id'))
                ->whereHas('roles', fn ($query) => $query->where('name', $role->name))
                ->exists())->toBeTrue();
        }
    }
});
