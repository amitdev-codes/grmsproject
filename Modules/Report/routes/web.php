<?php

use Illuminate\Support\Facades\Route;
use Modules\Report\Http\Controllers\ReportController;
use Modules\Report\Http\Controllers\InvestigationReportController;

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/reports', [ReportController::class, 'index'])
        ->middleware('permission:reports.view')
        ->name('report.index');
    Route::get('/reports/summary', [ReportController::class, 'summary'])
        ->middleware('permission:reports.view')
        ->name('report.summary');
    Route::get('/reports/annex', [ReportController::class, 'annex'])
        ->middleware('permission:reports.view')
        ->name('report.annex');
    Route::get('/reports/detailed', [ReportController::class, 'detailed'])
        ->middleware('permission:reports.view')
        ->name('report.detailed');

    Route::get('/investigation-reports', [InvestigationReportController::class, 'index'])
        ->middleware('permission:investigation_reports.view')
        ->name('investigation-reports.index');
    Route::get('/investigation-reports/create', [InvestigationReportController::class, 'create'])
        ->middleware('permission:investigation_reports.create')
        ->name('investigation-reports.create');
    Route::post('/investigation-reports', [InvestigationReportController::class, 'store'])
        ->middleware('permission:investigation_reports.create')
        ->name('investigation-reports.store');
    Route::get('/investigation-reports/{investigationReport}', [InvestigationReportController::class, 'show'])
        ->middleware('permission:investigation_reports.view')
        ->name('investigation-reports.show');
    Route::get('/investigation-reports/{investigationReport}/edit', [InvestigationReportController::class, 'edit'])
        ->middleware('permission:investigation_reports.edit')
        ->name('investigation-reports.edit');
    Route::put('/investigation-reports/{investigationReport}', [InvestigationReportController::class, 'update'])
        ->middleware('permission:investigation_reports.edit')
        ->name('investigation-reports.update');
    Route::delete('/investigation-reports/{investigationReport}', [InvestigationReportController::class, 'destroy'])
        ->middleware('permission:investigation_reports.delete')
        ->name('investigation-reports.destroy');
});
