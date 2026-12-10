<?php

namespace Modules\Setting\Services;

use App\Models\User;
use Modules\Setting\Models\AuthenticationSecuritySetting;

class AuthenticationSecurityPolicy
{
    public function requiresPasswordChange(User $user): bool
    {
        if ($user->hasRole('Super Admin')) {
            return false;
        }

        $settings = AuthenticationSecuritySetting::current();

        if ($settings->force_password_change_on_first_login && $user->must_change_password) {
            return true;
        }

        return $user->password_changed_at === null
            || $user->password_changed_at->lte(now()->subDays($settings->password_expiry_days));
    }
}
