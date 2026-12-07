<?php

use Illuminate\Support\Facades\Route;
use Modules\UserManagement\Http\Controllers\PermissionController;
use Modules\UserManagement\Http\Controllers\RoleController;
use Modules\UserManagement\Http\Controllers\UserController;


Route::middleware(['auth', 'verified'])->group(function () {
    // Static routes FIRST
    Route::post('/users/bulk-destroy', [UserController::class, 'bulkDestroy'])->middleware('permission:users.delete')->name('users.bulk-destroy');
    Route::get('/users/export', [UserController::class, 'export'])->middleware('permission:users.export')->name('users.export');
    Route::post('/users/import', [UserController::class, 'import'])->middleware('permission:users.import')->name('users.import');

    // Resource route AFTER
    Route::resource('users', UserController::class)->names('users')
        ->middlewareFor(['index', 'show'], 'permission:users.view')
        ->middlewareFor(['create', 'store'], 'permission:users.create')
        ->middlewareFor(['edit', 'update'], 'permission:users.edit')
        ->middlewareFor('destroy', 'permission:users.delete');

    Route::resource('roles', RoleController::class)->names('roles')
        ->middlewareFor(['index', 'show'], 'permission:roles.view')
        ->middlewareFor(['create', 'store'], 'permission:roles.create')
        ->middlewareFor(['edit', 'update'], 'permission:roles.edit')
        ->middlewareFor('destroy', 'permission:roles.delete');
    Route::resource('permissions', PermissionController::class)->names('permissions')
        ->middlewareFor(['index', 'show'], 'permission:permissions.view')
        ->middlewareFor(['create', 'store'], 'permission:permissions.create')
        ->middlewareFor(['edit', 'update'], 'permission:permissions.edit')
        ->middlewareFor('destroy', 'permission:permissions.delete');
});
