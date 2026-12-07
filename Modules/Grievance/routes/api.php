<?php

use Illuminate\Support\Facades\Route;
use Modules\Grievance\Http\Controllers\GrievanceController;
use Modules\Grievance\Http\Controllers\GrievanceDocumentationController;
use Modules\Grievance\Http\Controllers\MobilePublicApiController;
use Modules\Grievance\Http\Controllers\PublicGrievanceController;
use Modules\Grievance\Http\Controllers\ReferenceDataController;
use Modules\Grievance\Http\Controllers\UssdController;
use Modules\Grievance\Http\Middleware\ProtectPublicGrievanceLodging;

Route::post('/ussd', [UssdController::class, 'handle'])->name('ussd.handle');
Route::get('/grievance-docs', GrievanceDocumentationController::class)->name('grievance.docs');

Route::prefix('v1/mobile')->name('v1.mobile.')->group(function () {
    Route::get('/captcha', [MobilePublicApiController::class, 'captcha'])
        ->middleware('throttle:30,1')
        ->name('captcha');
    Route::get('/landing', [MobilePublicApiController::class, 'landing'])
        ->middleware('throttle:60,1')
        ->name('landing');
    Route::get('/reports/summary', [MobilePublicApiController::class, 'reportSummary'])
        ->middleware('throttle:60,1')
        ->name('reports.summary');
    Route::get('/projects', [MobilePublicApiController::class, 'projects'])
        ->middleware('throttle:60,1')
        ->name('projects');
    Route::post('/grievances', [MobilePublicApiController::class, 'lodge'])
        ->middleware(ProtectPublicGrievanceLodging::class)
        ->name('grievances.lodge');
    Route::post('/grievances/track', [MobilePublicApiController::class, 'track'])
        ->middleware('throttle:30,1')
        ->name('grievances.track');
});

Route::get('/v1/grievances/track', [PublicGrievanceController::class, 'track'])
    ->middleware('throttle:30,1')
    ->name('v1.grievances.track');

Route::middleware(['auth:sanctum'])->prefix('v1')->group(function () {
    Route::apiResource('grievances', GrievanceController::class)->names('grievance');
});

Route::prefix('v1')->group(function () {
    Route::post('/grievances/{grievance:tracking_no}/rating', [PublicGrievanceController::class, 'rate']);
    Route::post('/grievances/{grievance:tracking_no}/satisfaction', [PublicGrievanceController::class, 'recordSatisfaction'])
        ->middleware('throttle:10,1');
    Route::get('/grievance-categories', [ReferenceDataController::class, 'categories'])->middleware('throttle:60,1');
    Route::get('/districts', [ReferenceDataController::class, 'districts'])->middleware('throttle:60,1');
    Route::get('/divisions', [ReferenceDataController::class, 'divisions'])->middleware('throttle:60,1');
});
