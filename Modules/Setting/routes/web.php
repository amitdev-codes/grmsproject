<?php

use App\Http\Controllers\Settings\SecurityController;
use Illuminate\Support\Facades\Route;
use Modules\Setting\Http\Controllers\ApplicationSettingController;
use Modules\Setting\Http\Controllers\ApplicationTranslationController;
use Modules\Setting\Http\Controllers\AuthenticationSecuritySettingController;
use Modules\Setting\Http\Controllers\ContactMessageController;
use Modules\Setting\Http\Controllers\EmailSettingController;
use Modules\Setting\Http\Controllers\GrievanceIntakeSecuritySettingController;
use Modules\Setting\Http\Controllers\OptimizeAppController;
use Modules\Setting\Http\Controllers\ProfileUpdateController;
use Modules\Setting\Http\Controllers\SmsSettingController;

Route::middleware('auth')->group(function (): void {
    Route::get('password/change-required', [SecurityController::class, 'requirePasswordChange'])
        ->name('auth.password.change-required');
    Route::put('settings/password', [SecurityController::class, 'update'])
        ->middleware('throttle:6,1')
        ->name('user-password.update');
});

Route::middleware(['auth', 'verified', 'role:Super Admin'])
    ->prefix('settings/account-security')
    ->name('settings.account-security.')
    ->group(function (): void {
        Route::get('/', [AuthenticationSecuritySettingController::class, 'edit'])->name('edit');
        Route::put('/', [AuthenticationSecuritySettingController::class, 'update'])->name('update');
        Route::post('/users/{user}/unlock', [AuthenticationSecuritySettingController::class, 'unlock'])->name('unlock');
    });

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('contact-messages', [ContactMessageController::class, 'index'])
        ->middleware('permission:contacts.view')->name('contact-messages.index');
    Route::get('contact-messages/{contactMessage}', [ContactMessageController::class, 'show'])
        ->middleware('permission:contacts.view')->name('contact-messages.show');
    Route::get('contact-messages/{contactMessage}/edit', [ContactMessageController::class, 'edit'])
        ->middleware('permission:contacts.edit')->name('contact-messages.edit');
    Route::put('contact-messages/{contactMessage}', [ContactMessageController::class, 'update'])
        ->middleware('permission:contacts.edit')->name('contact-messages.update');

    Route::get('edit-profile', [ProfileUpdateController::class, 'edit'])->name('profile.edit');
    Route::patch('update-profile', [ProfileUpdateController::class, 'update'])->name('profile.update');

    Route::get('settings/application', [ApplicationSettingController::class, 'edit'])
        ->middleware('permission:application_settings.view')
        ->name('settings.application.edit');
    Route::patch('settings/application', [ApplicationSettingController::class, 'update'])
        ->middleware('permission:application_settings.edit')
        ->name('settings.application.update');

    Route::get('settings/security', [GrievanceIntakeSecuritySettingController::class, 'edit'])
        ->middleware('permission:grievance_intake_security_settings.view')
        ->name('settings.security.edit');
    Route::put('settings/security', [GrievanceIntakeSecuritySettingController::class, 'update'])
        ->middleware('permission:grievance_intake_security_settings.edit')
        ->name('settings.security.update');
    Route::get('settings/optimize', [OptimizeAppController::class, 'index'])
        ->middleware('permission:system_maintenance.view')
        ->name('settings.optimize.index');
    Route::post('settings/optimize', [OptimizeAppController::class, 'run'])
        ->middleware('permission:system_maintenance.run')
        ->name('settings.optimize.run');

    Route::prefix('settings/translations')->name('settings.translations.')->group(function (): void {
        Route::get('/', [ApplicationTranslationController::class, 'index'])->middleware('permission:translations.view')->name('index');
        Route::get('/create', [ApplicationTranslationController::class, 'create'])->middleware('permission:translations.create')->name('create');
        Route::post('/', [ApplicationTranslationController::class, 'store'])->middleware('permission:translations.create')->name('store');
        Route::get('/{translation}/edit', [ApplicationTranslationController::class, 'edit'])->middleware('permission:translations.edit')->name('edit');
        Route::put('/{translation}', [ApplicationTranslationController::class, 'update'])->middleware('permission:translations.edit')->name('update');
        Route::delete('/{translation}', [ApplicationTranslationController::class, 'destroy'])->middleware('permission:translations.delete')->name('destroy');
    });

    Route::resource('settings/email', EmailSettingController::class)
        ->parameters(['email' => 'emailSetting'])
        ->names('settings.email')
        ->except(['show'])
        ->middlewareFor('index', 'permission:email_settings.view')
        ->middlewareFor(['create', 'store'], 'permission:email_settings.create')
        ->middlewareFor(['edit', 'update'], 'permission:email_settings.edit')
        ->middlewareFor('destroy', 'permission:email_settings.delete');
    Route::resource('settings/sms', SmsSettingController::class)
        ->parameters(['sms' => 'smsSetting'])
        ->names('settings.sms')
        ->except(['show'])
        ->middlewareFor('index', 'permission:sms_settings.view')
        ->middlewareFor(['create', 'store'], 'permission:sms_settings.create')
        ->middlewareFor(['edit', 'update'], 'permission:sms_settings.edit')
        ->middlewareFor('destroy', 'permission:sms_settings.delete');
});
