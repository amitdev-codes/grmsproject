<?php

namespace App\Providers;

use App\Actions\Fortify\CreateNewUser;
use App\Actions\Fortify\ResetUserPassword;
use App\Models\User;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Laravel\Fortify\Features;
use Laravel\Fortify\Fortify;
use Modules\Setting\Models\AuthenticationSecuritySetting;

class FortifyServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureActions();
        $this->configureViews();
        $this->configureRateLimiting();
    }

    /**
     * Configure Fortify actions.
     */
    private function configureActions(): void
    {
        Fortify::authenticateUsing(function (Request $request): ?User {
            $identifier = trim((string) $request->input('login'));

            $user = User::query()
                ->where('email', $identifier)
                ->orWhere('username', $identifier)
                ->first();

            if (! $user) {
                $digits = preg_replace('/\D+/', '', $identifier);

                $user = User::query()
                    ->whereRaw("REPLACE(REPLACE(REPLACE(phone, ' ', ''), '-', ''), '+', '') = ?", [$digits])
                    ->first();
            }

            if (! $user) {
                return null;
            }

            $settings = AuthenticationSecuritySetting::current();
            $lockedAccount = false;
            $authenticatedUser = DB::transaction(function () use (
                $user,
                $request,
                $settings,
                &$lockedAccount,
            ): ?User {
                $user = User::query()
                    ->whereKey($user->getKey())
                    ->lockForUpdate()
                    ->first();

                if (! $user || ! $user->status) {
                    return null;
                }

                if ($user->locked_at !== null) {
                    $lockedAccount = true;

                    return null;
                }

                if ($user->failed_login_attempts >= $settings->failed_login_attempt_limit) {
                    $user->forceFill(['locked_at' => now()])->save();
                    $lockedAccount = true;

                    return null;
                }

                if (! Hash::check((string) $request->input('password'), $user->password)) {
                    $attempts = $user->failed_login_attempts + 1;
                    $lockedAccount = $attempts >= $settings->failed_login_attempt_limit;

                    $user->forceFill([
                        'failed_login_attempts' => $attempts,
                        'locked_at' => $lockedAccount ? now() : null,
                    ])->save();

                    return null;
                }

                $user->forceFill(['failed_login_attempts' => 0])->save();

                return $user;
            });

            if ($lockedAccount) {
                throw ValidationException::withMessages([
                    Fortify::username() => __('Your account is locked. Contact a Super Admin to unlock it.'),
                ]);
            }

            return $authenticatedUser;
        });

        Fortify::resetUserPasswordsUsing(ResetUserPassword::class);
        Fortify::createUsersUsing(CreateNewUser::class);
    }

    /**
     * Configure Fortify views.
     */
    private function configureViews(): void
    {
        Fortify::loginView(fn (Request $request) => Inertia::render('auth/login', [
            'canResetPassword' => Features::enabled(Features::resetPasswords()),
            'status' => $request->session()->get('status'),
        ]));

        Fortify::resetPasswordView(fn (Request $request) => Inertia::render('auth/reset-password', [
            'email' => $request->input('email'),
            'token' => $request->route('token'),
            'passwordRules' => Password::defaults()->toPasswordRulesString(),
        ]));

        Fortify::requestPasswordResetLinkView(fn (Request $request) => Inertia::render('auth/forgot-password', [
            'status' => $request->session()->get('status'),
        ]));

        Fortify::verifyEmailView(fn (Request $request) => Inertia::render('auth/verify-email', [
            'status' => $request->session()->get('status'),
        ]));

        Fortify::registerView(fn () => Inertia::render('auth/register', [
            'passwordRules' => Password::defaults()->toPasswordRulesString(),
        ]));

        Fortify::twoFactorChallengeView(fn () => Inertia::render('auth/two-factor-challenge'));

        Fortify::confirmPasswordView(fn () => Inertia::render('auth/confirm-password'));
    }

    /**
     * Configure rate limiting.
     */
    private function configureRateLimiting(): void
    {
        RateLimiter::for('two-factor', function (Request $request) {
            return Limit::perMinute(5)->by($request->session()->get('login.id'));
        });

        RateLimiter::for('login', function (Request $request) {
            $throttleKey = Str::transliterate(Str::lower($request->input(Fortify::username())).'|'.$request->ip());

            return Limit::perMinute(AuthenticationSecuritySetting::current()->login_throttle_limit_per_minute)
                ->by($throttleKey);
        });

    }
}
