<?php

namespace Modules\Setting\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateAuthenticationSecuritySettingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasRole('Super Admin') ?? false;
    }

    public function rules(): array
    {
        return [
            'force_password_change_on_first_login' => ['required', 'boolean'],
            'password_expiry_days' => ['required', 'integer', 'between:1,3650'],
            'login_throttle_limit_per_minute' => ['required', 'integer', 'between:1,120'],
            'failed_login_attempt_limit' => ['required', 'integer', 'between:1,20'],
        ];
    }
}
