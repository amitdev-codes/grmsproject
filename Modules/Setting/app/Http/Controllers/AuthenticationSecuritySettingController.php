<?php

namespace Modules\Setting\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Setting\Http\Requests\UpdateAuthenticationSecuritySettingRequest;
use Modules\Setting\Models\AuthenticationSecuritySetting;

class AuthenticationSecuritySettingController extends Controller
{
    public function edit(): Response
    {
        $settings = AuthenticationSecuritySetting::current();
        $lockedUsers = User::query()
            ->whereNotNull('locked_at')
            ->select([
                'id',
                'first_name',
                'middle_name',
                'last_name',
                'email',
                'username',
                'failed_login_attempts',
                'locked_at',
            ])
            ->latest('locked_at')
            ->paginate(10)
            ->through(fn (User $user): array => [
                'id' => $user->id,
                'name' => $user->full_name,
                'email' => $user->email,
                'username' => $user->username,
                'failed_login_attempts' => $user->failed_login_attempts,
                'locked_at' => $user->locked_at?->toDateTimeString(),
            ]);

        return Inertia::render('Setting::Settings/AuthenticationSecuritySettings', [
            'settings' => [
                'force_password_change_on_first_login' => $settings->force_password_change_on_first_login,
                'password_expiry_days' => $settings->password_expiry_days,
                'login_throttle_limit_per_minute' => $settings->login_throttle_limit_per_minute,
                'failed_login_attempt_limit' => $settings->failed_login_attempt_limit,
            ],
            'lockedUsers' => $lockedUsers,
        ]);
    }

    public function update(UpdateAuthenticationSecuritySettingRequest $request): RedirectResponse
    {
        AuthenticationSecuritySetting::current()->update($request->validated());

        return back()->with('success', 'Authentication security settings updated.');
    }

    public function unlock(Request $request, User $user): RedirectResponse
    {
        abort_unless($request->user()?->hasRole('Super Admin'), 403);

        $user->forceFill([
            'locked_at' => null,
            'failed_login_attempts' => 0,
        ])->save();

        return back()->with('success', 'User account unlocked.');
    }
}
