<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\PasswordUpdateRequest;
use App\Http\Requests\Settings\TwoFactorAuthenticationRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;
use Laravel\Fortify\Features;
use Modules\Setting\Services\AuthenticationSecurityPolicy;

class SecurityController extends Controller
{
    public function requirePasswordChange(
        Request $request,
        AuthenticationSecurityPolicy $passwordPolicy,
    ): Response|RedirectResponse {
        $user = $request->user();
        abort_unless($user instanceof User, 403);

        if (! $passwordPolicy->requiresPasswordChange($user)) {
            return redirect()->route('dashboard');
        }

        return Inertia::render('auth/force-password-change', [
            'passwordRules' => Password::defaults()->toPasswordRulesString(),
        ]);
    }

    /**
     * Show the user's security settings page.
     */
    public function edit(TwoFactorAuthenticationRequest $request): Response
    {
        $props = [
            'canManageTwoFactor' => Features::canManageTwoFactorAuthentication(),
            'passwordRules' => Password::defaults()->toPasswordRulesString(),
        ];

        if (Features::canManageTwoFactorAuthentication()) {
            $request->ensureStateIsValid();

            $props['twoFactorEnabled'] = $request->user()->hasEnabledTwoFactorAuthentication();
            $props['requiresConfirmation'] = Features::optionEnabled(Features::twoFactorAuthentication(), 'confirm');
        }

        return Inertia::render('settings/security', $props);
    }

    /**
     * Update the user's password.
     */
    public function update(
        PasswordUpdateRequest $request,
        AuthenticationSecurityPolicy $passwordPolicy,
    ): RedirectResponse {
        $user = $request->user();
        abort_unless($user instanceof User, 403);
        $changeRequired = $passwordPolicy->requiresPasswordChange($user);

        $user->forceFill([
            'password' => $request->validated('password'),
            'password_changed_at' => now(),
            'must_change_password' => false,
        ]);
        $user->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Password updated.')]);

        return $changeRequired
            ? redirect()->route('dashboard')
            : back();
    }
}
