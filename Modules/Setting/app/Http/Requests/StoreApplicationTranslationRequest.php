<?php

namespace Modules\Setting\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreApplicationTranslationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can($this->isMethod('post') ? 'translations.create' : 'translations.edit') ?? false;
    }

    public function rules(): array
    {
        return [
            'translation_key' => ['required', 'string', 'max:191', 'regex:/^[^\r\n]+$/u', Rule::unique('application_translations')],
            'english_text' => ['required', 'string', 'max:10000'],
            'sesotho_text' => ['nullable', 'string', 'max:10000'],
        ];
    }
}
