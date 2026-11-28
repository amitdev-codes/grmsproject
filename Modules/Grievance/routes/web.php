<?php

use Illuminate\Support\Facades\Route;
use Modules\Frontend\Http\Controllers\DistrictFromCoordinatesController;
use Modules\Frontend\Http\Controllers\GeminiDictationController;
use Modules\Frontend\Http\Controllers\SimilarGrievanceController;
use Modules\Grievance\Http\Controllers\GrievanceCategoryController;
use Modules\Grievance\Http\Controllers\GrievanceChannelController;
use Modules\Grievance\Http\Controllers\GrievanceController;
use Modules\Grievance\Http\Controllers\GrievanceDelayNoticeController;
use Modules\Grievance\Http\Controllers\GrievanceEscalationController;
use Modules\Grievance\Http\Controllers\GrievanceMessageController;
use Modules\Grievance\Http\Controllers\GrievanceRoutingController;
use Modules\Grievance\Http\Controllers\GrievanceStatusHistoryController;
use Modules\Grievance\Http\Controllers\GrievanceWorkflowController;
use Modules\Grievance\Http\Controllers\GrievanceWorkflowStepController;
use Modules\Grievance\Http\Controllers\PublicGrievanceController;
use Modules\Grievance\Http\Controllers\ResolutionController;
use Modules\Grievance\Http\Controllers\VoiceGrievanceController;
use Modules\Grievance\Http\Middleware\ProtectPublicGrievanceLodging;

Route::middleware(['auth', 'verified'])->group(function () {
    // grievance categories
    Route::post('/grievance-categories/bulk-destroy', [GrievanceCategoryController::class, 'bulkDestroy'])->name('grievance-categories.bulk-destroy');
    Route::get('/grievance-categories/export', [GrievanceCategoryController::class, 'export'])->name('grievance-categories.export');
    Route::post('/grievance-categories/import', [GrievanceCategoryController::class, 'import'])->name('grievance-categories.import');
    Route::resource('grievance-categories', GrievanceCategoryController::class)->names('grievance-categories');
    // grievance channel
    Route::post('/grievance-channel/bulk-destroy', [GrievanceChannelController::class, 'bulkDestroy'])->name('grievance-channels.bulk-destroy');
    Route::get('/grievance-channel/export', [GrievanceChannelController::class, 'export'])->name('grievance-channels.export');
    Route::post('/grievance-channel/import', [GrievanceChannelController::class, 'import'])->name('grievance-channels.import');
    Route::resource('grievance-channels', GrievanceChannelController::class)->names('grievance-channels');
    // grievance status histories
    Route::post('/grievance-status-histories/bulk-destroy', [GrievanceStatusHistoryController::class, 'bulkDestroy'])->name('grievance-status-histories.bulk-destroy');
    Route::get('/grievance-status-histories/export', [GrievanceStatusHistoryController::class, 'export'])->name('grievance-status-histories.export');
    Route::post('/grievance-status-histories/import', [GrievanceStatusHistoryController::class, 'import'])->name('grievance-status-histories.import');
    Route::resource('grievance-status-histories', GrievanceStatusHistoryController::class)->names('grievance-status-histories');
    // grievance messages
    Route::post('/grievance-messages/bulk-destroy', [GrievanceMessageController::class, 'bulkDestroy'])->name('grievance-messages.bulk-destroy');
    Route::get('/grievance-messages/export', [GrievanceMessageController::class, 'export'])->name('grievance-messages.export');
    Route::post('/grievance-messages/import', [GrievanceMessageController::class, 'import'])->name('grievance-messages.import');
    Route::resource('grievance-messages', GrievanceMessageController::class)->names('grievance-messages');
    // grievance escalations
    Route::post('/grievance-escalations/bulk-destroy', [GrievanceEscalationController::class, 'bulkDestroy'])->name('grievance-escalations.bulk-destroy');
    Route::get('/grievance-escalations/export', [GrievanceEscalationController::class, 'export'])->name('grievance-escalations.export');
    Route::post('/grievance-escalations/import', [GrievanceEscalationController::class, 'import'])->name('grievance-escalations.import');
    Route::resource('grievance-escalations', GrievanceEscalationController::class)->names('grievance-escalations');
    Route::get('/grievance-workflow-steps', [GrievanceWorkflowStepController::class, 'index'])
        ->middleware('permission:grievance_workflow_steps.view')
        ->name('grievance-workflow-steps.index');
    Route::get('/grievance-workflow-steps/create', [GrievanceWorkflowStepController::class, 'create'])
        ->middleware('permission:grievance_workflow_steps.create')
        ->name('grievance-workflow-steps.create');
    Route::post('/grievance-workflow-steps', [GrievanceWorkflowStepController::class, 'store'])
        ->middleware('permission:grievance_workflow_steps.create')
        ->name('grievance-workflow-steps.store');
    Route::get('/grievance-workflow-steps/{grievance_workflow_step}/edit', [GrievanceWorkflowStepController::class, 'edit'])
        ->middleware('permission:grievance_workflow_steps.edit')
        ->name('grievance-workflow-steps.edit');
    Route::put('/grievance-workflow-steps/{grievance_workflow_step}', [GrievanceWorkflowStepController::class, 'update'])
        ->middleware('permission:grievance_workflow_steps.edit')
        ->name('grievance-workflow-steps.update');
    Route::delete('/grievance-workflow-steps/{grievance_workflow_step}', [GrievanceWorkflowStepController::class, 'destroy'])
        ->middleware('permission:grievance_workflow_steps.delete')
        ->name('grievance-workflow-steps.destroy');
    // grievance resolutions
    Route::post('/resolutions/bulk-destroy', [ResolutionController::class, 'bulkDestroy'])->name('resolutions.bulk-destroy');
    Route::get('/resolutions/export', [ResolutionController::class, 'export'])->name('resolutions.export');
    Route::post('/resolutions/import', [ResolutionController::class, 'import'])->name('resolutions.import');
    Route::resource('resolutions', ResolutionController::class)->names('resolutions');
    Route::get('/resolutions/{resolution}/print', [ResolutionController::class, 'print'])->name('resolutions.print');
});
// Route::middleware(['auth', 'role:Helpdesk Officer|IT Admin|Super Admin'])
Route::middleware(['auth', 'verified', 'permission:grievances.view'])
    ->prefix('grievances')->name('grievances.')->group(function () {
        Route::get('/', [GrievanceController::class, 'index'])->name('index');
        Route::get('/export', [GrievanceController::class, 'export'])->middleware('permission:grievances.export')->name('export');
        Route::get('/pending', [GrievanceController::class, 'index'])->name('pending');
        Route::post('/{grievance}/workflow-action', [GrievanceWorkflowController::class, 'act'])->name('workflow-action');
        Route::get('/workflow-documents/{document}', [GrievanceWorkflowController::class, 'download'])->name('workflow-documents.download');
        Route::get('/create', [GrievanceController::class, 'create'])->middleware('permission:grievances.create')->name('create');
        Route::post('/', [GrievanceController::class, 'store'])->middleware('permission:grievances.create')->name('store');
        Route::get('/{grievance}', [GrievanceController::class, 'show'])->name('show');
        Route::get('/{grievance}/edit', [GrievanceController::class, 'edit'])->name('edit');
        Route::put('/{grievance}', [GrievanceController::class, 'update'])->middleware('permission:grievances.edit')->name('update');
        Route::delete('/bulk', [GrievanceController::class, 'bulkDestroy'])->middleware('permission:grievances.delete')->name('bulk-destroy');
        Route::delete('/{grievance}', [GrievanceController::class, 'destroy'])->middleware('permission:grievances.delete')->name('destroy');
    });
Route::middleware([
    'auth',
    'verified',
    'role:Super Admin|Admin|IT Admin|RD Officer|Helpdesk Officer',
])->prefix('grievances')->name('grievances.')->group(function () {
    Route::get('/delay-notices', [GrievanceDelayNoticeController::class, 'index'])
        ->middleware('permission:grievance_delay_notices.manage')
        ->name('delay-notices.index');
    Route::get('/{grievance}/delay-notices/create', [GrievanceDelayNoticeController::class, 'create'])
        ->name('delay-notices.create');
    Route::post('/{grievance}/delay-notices', [GrievanceDelayNoticeController::class, 'store'])
        ->name('delay-notices.store');
});
Route::middleware(['auth', 'verified', 'permission:grievances.view'])
    ->prefix('voice-grievances')->name('voice-grievances.')->group(function () {
        Route::get('/', [VoiceGrievanceController::class, 'index'])->name('index');
        Route::get('/{voiceGrievance}/audio', [VoiceGrievanceController::class, 'audio'])->name('audio');
        Route::get('/{voiceGrievance}', [VoiceGrievanceController::class, 'show'])->name('show');
        Route::post('/{voiceGrievance}/review', [VoiceGrievanceController::class, 'review'])
            ->middleware('permission:grievances.create')->name('review');
        Route::post('/{voiceGrievance}/file', [VoiceGrievanceController::class, 'file'])
            ->middleware('permission:grievances.create')->name('file');
    });
Route::prefix('grievances')->group(function () {
    Route::get('/captcha', [PublicGrievanceController::class, 'captcha']);
    Route::get('/district-from-location', DistrictFromCoordinatesController::class)->middleware('throttle:10,1');
    Route::post('/transcribe-dictation', GeminiDictationController::class)->middleware('throttle:10,1');
    Route::post('/check-similar', [SimilarGrievanceController::class, 'check'])->middleware(ProtectPublicGrievanceLodging::class);
    Route::post('/add', [PublicGrievanceController::class, 'store'])->middleware(ProtectPublicGrievanceLodging::class);
    Route::get('/track', [PublicGrievanceController::class, 'track'])
        ->middleware('throttle:30,1');
    Route::post('/{grievance:tracking_no}/messages', [PublicGrievanceController::class, 'storeMessage']);
});
Route::middleware(['auth', 'verified'])->prefix('grievances')->name('grievances.')->group(function () {
    Route::middleware(['role:Director|Super Admin', 'permission:grievances.view'])->group(function () {
        Route::get('/triage', [GrievanceRoutingController::class, 'triageQueue'])->name('triage');
        Route::post('/{grievance}/allocate-division', [GrievanceRoutingController::class, 'allocateDivision'])->middleware('permission:grievances.allocate')->name('allocate-division');
        Route::post('/{grievance}/reject', [GrievanceRoutingController::class, 'reject'])->middleware('permission:grievances.close')->name('reject');
        Route::post('/{grievance}/close', [GrievanceRoutingController::class, 'close'])->middleware('permission:grievances.close')->name('close');
    });

    Route::middleware(['role:Division Director|Super Admin', 'permission:grievances.allocate'])->group(function () {
        Route::get('/division-queue', [GrievanceRoutingController::class, 'divisionQueue'])->name('division-queue');
        Route::post('/{grievance}/allocate-section', [GrievanceRoutingController::class, 'allocateSection'])->name('allocate-section');
    });

    Route::middleware(['role:Section Manager|Super Admin', 'permission:grievances.assign'])->group(function () {
        Route::get('/section-queue', [GrievanceRoutingController::class, 'sectionQueue'])->name('section-queue');
        Route::post('/{grievance}/reject-allocation', [GrievanceRoutingController::class, 'rejectAllocation'])->name('reject-allocation');
        Route::post('/{grievance}/assign-officer', [GrievanceRoutingController::class, 'assignOfficer'])->name('assign-officer');
    });

    Route::post('/{grievance}/resolve', [GrievanceRoutingController::class, 'resolve'])
        ->middleware(['role:Helpdesk Officer|Section Manager|Director|Super Admin', 'permission:grievances.resolve'])
        ->name('resolve');
    Route::post('/{grievance}/start-investigation', [GrievanceRoutingController::class, 'startInvestigation'])
        ->middleware(['role:Helpdesk Officer|Content Editor', 'permission:grievances.resolve'])
        ->name('start-investigation');
});
