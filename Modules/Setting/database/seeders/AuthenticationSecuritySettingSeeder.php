<?php

namespace Modules\Setting\Database\Seeders;

use Illuminate\Database\Seeder;
use Modules\Setting\Models\AuthenticationSecuritySetting;

class AuthenticationSecuritySettingSeeder extends Seeder
{
    public function run(): void
    {
        AuthenticationSecuritySetting::query()->firstOrCreate(
            ['id' => 1],
            [
                'force_password_change_on_first_login' => true,
                'password_expiry_days' => 90,
                'login_throttle_limit_per_minute' => 5,
                'failed_login_attempt_limit' => 5,
            ],
        );
    }
}
