<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

test('users with a first-login password requirement are redirected to change it', function () {
    $user = User::factory()->create(['must_change_password' => true]);

    $response = $this->actingAs($user)->get(route('profile.edit'));

    $response->assertRedirect(route('auth.password.change-required'));
    $this->actingAs($user)
        ->get(route('auth.password.change-required'))
        ->assertInertia(fn ($page) => $page->component('auth/force-password-change'));
});

test('expired passwords require change while super admins are exempt', function () {
    $expiredUser = User::factory()->create([
        'must_change_password' => false,
        'password_changed_at' => now()->subDays(91),
    ]);

    $this->actingAs($expiredUser)
        ->get(route('profile.edit'))
        ->assertRedirect(route('auth.password.change-required'));

    $superAdmin = User::factory()->create([
        'must_change_password' => true,
        'password_changed_at' => now()->subYears(2),
    ]);
    $superAdmin->assignRole(Role::findOrCreate('Super Admin', 'web'));

    $this->actingAs($superAdmin)->get(route('profile.edit'))->assertOk();
});

test('changing a password clears the first-login flag and refreshes its age', function () {
    $user = User::factory()->create(['must_change_password' => true]);

    $this->actingAs($user)->put(route('user-password.update'), [
        'current_password' => 'password',
        'password' => 'NewStrongPass123!',
        'password_confirmation' => 'NewStrongPass123!',
    ])->assertRedirect(route('dashboard'));

    expect($user->fresh()->must_change_password)->toBeFalse()
        ->and($user->fresh()->password_changed_at->isToday())->toBeTrue();
});

test('the configured number of bad passwords locks an account', function () {
    $user = User::factory()->create();

    for ($attempt = 0; $attempt < 5; $attempt++) {
        $this->post(route('login.store'), [
            'login' => $user->email,
            'password' => 'wrong-password',
        ]);
    }

    expect($user->fresh()->failed_login_attempts)->toBe(5)
        ->and($user->fresh()->locked_at)->not->toBeNull();
});

test('only super admins can access account security settings and unlock users', function () {
    $ordinaryUser = User::factory()->create();
    $lockedUser = User::factory()->create([
        'locked_at' => now(),
        'failed_login_attempts' => 5,
    ]);

    $this->actingAs($ordinaryUser)
        ->get(route('settings.account-security.edit'))
        ->assertForbidden();

    $superAdmin = User::factory()->create();
    $superAdmin->assignRole(Role::findOrCreate('Super Admin', 'web'));

    $this->actingAs($superAdmin)
        ->post(route('settings.account-security.unlock', $lockedUser))
        ->assertRedirect();

    expect($lockedUser->fresh()->locked_at)->toBeNull()
        ->and($lockedUser->fresh()->failed_login_attempts)->toBe(0);
});
