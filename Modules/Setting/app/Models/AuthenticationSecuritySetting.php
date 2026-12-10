<?php

namespace Modules\Setting\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * @property bool $force_password_change_on_first_login
 * @property int $password_expiry_days
 * @property int $login_throttle_limit_per_minute
 * @property int $failed_login_attempt_limit
 */
class AuthenticationSecuritySetting extends Model
{
    protected $table = 'authentication_security_settings';

    protected $fillable = [
        'force_password_change_on_first_login',
        'password_expiry_days',
        'login_throttle_limit_per_minute',
        'failed_login_attempt_limit',
    ];

    protected function casts(): array
    {
        return [
            'force_password_change_on_first_login' => 'boolean',
            'password_expiry_days' => 'integer',
            'login_throttle_limit_per_minute' => 'integer',
            'failed_login_attempt_limit' => 'integer',
        ];
    }

    public static function current(): self
    {
        return self::query()->firstOrCreate(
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
