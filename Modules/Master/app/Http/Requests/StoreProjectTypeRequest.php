<?php

namespace Modules\Master\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreProjectTypeRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'code' => ['required', 'string', 'max:30', 'unique:project_types,code'],
            'name' => ['required', 'string', 'max:255'],
            'name_st' => ['nullable', 'string', 'max:255'],
            'category' => ['required', 'string', 'max:50'],
            'assigned_role' => ['required', 'array', 'min:1'],
            'assigned_role.*' => ['required', 'string', 'distinct', 'exists:roles,code'],
            'office' => ['required', 'string', 'exists:offices,code'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['nullable', 'boolean'],
        ];
    }

    public function authorize(): bool
    {
        return true;
    }
}
