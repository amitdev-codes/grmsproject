<?php

use Illuminate\Foundation\Testing\RefreshDatabase;
use Modules\Master\Database\Seeders\ProjectTypeSeeder;
use Modules\Master\Models\ProjectType;

uses(RefreshDatabase::class);

it('seeds project types with category-specific role and office routing', function () {
    $this->seed(ProjectTypeSeeder::class);

    $construction = ProjectType::query()->where('code', 'CONSTRUCTION')->firstOrFail();
    expect($construction->category)->toBe('category1')
        ->and($construction->assigned_role)->toBe([
            'CONTRACTOR_CLO',
            'ENVIRONMENTAL_CONTROL_OFFICER',
        ])
        ->and($construction->office)->toBe('CONSULTANT');

    $routineMaintenance = ProjectType::query()->where('code', 'ROUTINE_MAINT')->firstOrFail();
    expect($routineMaintenance->category)->toBe('category2')
        ->and($routineMaintenance->assigned_role)->toBe(['CONTRACTOR_CLO'])
        ->and($routineMaintenance->office)->toBe('CONSULTANT');

    $bridgeConstruction = ProjectType::query()->where('code', 'BRIDGE_CONSTR')->firstOrFail();
    expect($bridgeConstruction->category)->toBe('category3')
        ->and($bridgeConstruction->assigned_role)->toBe(['PROJECT_SUPERVISOR'])
        ->and($bridgeConstruction->office)->toBe('RD_OFFICE');

    $bridgeMaintenance = ProjectType::query()->where('code', 'BRIDGE_MAINT')->firstOrFail();
    expect($bridgeMaintenance->category)->toBe('category4')
        ->and($bridgeMaintenance->assigned_role)->toBe(['REGIONAL_MANAGER'])
        ->and($bridgeMaintenance->office)->toBe('RD_OFFICE');
});
