<?php

use Illuminate\Support\Facades\Route;
use Modules\Master\Http\Controllers\DistrictController;
use Modules\Master\Http\Controllers\DivisionController;
use Modules\Master\Http\Controllers\LocationController;
use Modules\Master\Http\Controllers\SectionController;
use Modules\Master\Http\Controllers\ProjectTypeController;
use Modules\Master\Http\Controllers\ServiceProviderController;
use Modules\Master\Http\Controllers\ProjectController;
use Modules\Master\Http\Controllers\GrievanceSlaPolicyController;
use Modules\Master\Http\Controllers\GrievanceEscalationRuleController;

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/locations/divisions', [LocationController::class, 'divisions'])->middleware('permission:divisions.view')->name('locations.divisions');
    Route::get('/locations/sections', [LocationController::class, 'sections'])->middleware('permission:sections.view')->name('locations.sections');

    // Districts
    Route::post('/districts/bulk-destroy', [DistrictController::class, 'bulkDestroy'])->middleware('permission:districts.delete')->name('districts.bulk-destroy');
    Route::get('/districts/export', [DistrictController::class, 'export'])->middleware('permission:districts.export')->name('districts.export');
    Route::post('/districts/import', [DistrictController::class, 'import'])->middleware('permission:districts.import')->name('districts.import');
    Route::resource('districts', DistrictController::class)->names('districts')
        ->middlewareFor(['index', 'show'], 'permission:districts.view')
        ->middlewareFor(['create', 'store'], 'permission:districts.create')
        ->middlewareFor(['edit', 'update'], 'permission:districts.edit')
        ->middlewareFor('destroy', 'permission:districts.delete');

    // Divisions
    Route::post('/divisions/bulk-destroy', [DivisionController::class, 'bulkDestroy'])->middleware('permission:divisions.delete')->name('divisions.bulk-destroy');
    Route::get('/divisions/export', [DivisionController::class, 'export'])->middleware('permission:divisions.export')->name('divisions.export');
    Route::post('/divisions/import', [DivisionController::class, 'import'])->middleware('permission:divisions.import')->name('divisions.import');
    Route::resource('divisions', DivisionController::class)->names('divisions')
        ->middlewareFor(['index', 'show'], 'permission:divisions.view')
        ->middlewareFor(['create', 'store'], 'permission:divisions.create')
        ->middlewareFor(['edit', 'update'], 'permission:divisions.edit')
        ->middlewareFor('destroy', 'permission:divisions.delete');

    // Sections
    Route::post('/sections/bulk-destroy', [SectionController::class, 'bulkDestroy'])->middleware('permission:sections.delete')->name('sections.bulk-destroy');
    Route::get('/sections/export', [SectionController::class, 'export'])->middleware('permission:sections.export')->name('sections.export');
    Route::post('/sections/import', [SectionController::class, 'import'])->middleware('permission:sections.import')->name('sections.import');
    Route::resource('sections', SectionController::class)->names('sections')
        ->middlewareFor(['index', 'show'], 'permission:sections.view')
        ->middlewareFor(['create', 'store'], 'permission:sections.create')
        ->middlewareFor(['edit', 'update'], 'permission:sections.edit')
        ->middlewareFor('destroy', 'permission:sections.delete');

    // GRMS reference data defined in the Master module migrations.
    Route::resource('project-types', ProjectTypeController::class)->parameters(['project-types' => 'record'])->names('project-types')
        ->middlewareFor(['index', 'show'], 'permission:project_types.view')
        ->middlewareFor(['create', 'store'], 'permission:project_types.create')
        ->middlewareFor(['edit', 'update'], 'permission:project_types.edit')
        ->middlewareFor('destroy', 'permission:project_types.delete');
    Route::resource('service-providers', ServiceProviderController::class)->parameters(['service-providers' => 'record'])->names('service-providers')
        ->middlewareFor(['index', 'show'], 'permission:service_providers.view')
        ->middlewareFor(['create', 'store'], 'permission:service_providers.create')
        ->middlewareFor(['edit', 'update'], 'permission:service_providers.edit')
        ->middlewareFor('destroy', 'permission:service_providers.delete');
    Route::resource('projects', ProjectController::class)->parameters(['projects' => 'record'])->names('projects')
        ->middlewareFor(['index', 'show'], 'permission:projects.view')
        ->middlewareFor(['create', 'store'], 'permission:projects.create')
        ->middlewareFor(['edit', 'update'], 'permission:projects.edit')
        ->middlewareFor('destroy', 'permission:projects.delete');
    Route::resource('grievance-sla-policies', GrievanceSlaPolicyController::class)->parameters(['grievance-sla-policies' => 'record'])->names('grievance-sla-policies')
        ->middlewareFor(['index', 'show'], 'permission:grievance_sla_policies.view')
        ->middlewareFor(['create', 'store'], 'permission:grievance_sla_policies.create')
        ->middlewareFor(['edit', 'update'], 'permission:grievance_sla_policies.edit')
        ->middlewareFor('destroy', 'permission:grievance_sla_policies.delete');
    Route::resource('grievance-escalation-rules', GrievanceEscalationRuleController::class)->parameters(['grievance-escalation-rules' => 'record'])->names('grievance-escalation-rules')
        ->middlewareFor(['index', 'show'], 'permission:grievance_escalation_rules.view')
        ->middlewareFor(['create', 'store'], 'permission:grievance_escalation_rules.create')
        ->middlewareFor(['edit', 'update'], 'permission:grievance_escalation_rules.edit')
        ->middlewareFor('destroy', 'permission:grievance_escalation_rules.delete');
});
