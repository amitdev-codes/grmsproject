<?php

namespace Modules\Grievance\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class TrackGrievanceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'ref' => ['required', 'string', 'max:255'],
            'contact' => ['nullable', 'string', 'max:255'],
        ];
    }

    protected function prepareForValidation(): void
    {
        $reference = $this->input('ref')
            ?? $this->input('tracking_number')
            ?? $this->input('grievance_number')
            ?? $this->input('reference');

        if ($reference !== null) {
            $this->merge(['ref' => trim((string) $reference)]);
        }
    }
}
