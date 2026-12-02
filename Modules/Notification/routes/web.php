<?php

use Illuminate\Support\Facades\Route;
use Modules\Notification\Http\Controllers\NotificationController;

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/notifications', [NotificationController::class, 'index'])->middleware('permission:notifications.view')->name('notification.index');
    Route::get('/notifications/{notification}/open', [NotificationController::class, 'open'])->middleware('permission:notifications.view')->name('notification.open');
    Route::post('/notifications/{notification}/read', [NotificationController::class, 'markRead'])->middleware('permission:notifications.edit')->name('notification.read');
    Route::post('/notifications/{notification}/unread', [NotificationController::class, 'markUnread'])->middleware('permission:notifications.edit')->name('notification.unread');
    Route::post('/notifications/read-all', [NotificationController::class, 'markAllRead'])->middleware('permission:notifications.edit')->name('notification.read-all');
});
