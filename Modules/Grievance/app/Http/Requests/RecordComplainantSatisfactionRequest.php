<?php

namespace Modules\Grievance\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class RecordComplainantSatisfactionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'satisfied' => ['required', 'boolean'],
            'contact' => ['nullable', 'string'],
        ];
    }
}
