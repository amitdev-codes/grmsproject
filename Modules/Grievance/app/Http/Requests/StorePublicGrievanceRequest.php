<?php

namespace Modules\Grievance\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class StorePublicGrievanceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'category_id' => ['required', 'integer', 'exists:grievance_categories,id'],
            'district_id' => ['required', 'exists:districts,id'],
            'division_id' => ['nullable', 'exists:divisions,id'],
            'project_id' => ['nullable', 'exists:projects,id'],
            'source_grievance_reference' => ['nullable', 'string', 'max:20', 'exists:grievances,reference_no'],
            'is_previously_lodged' => ['required', 'boolean'],
            'is_previously_finalized' => ['sometimes', 'boolean'],
            'informal_resolution_attempted' => ['required', 'boolean'],
            'informal_resolution_details' => [
                'nullable',
                'string',
                'max:3000',
                'required_if:informal_resolution_attempted,1',
            ],
            'previous_grievance_details' => [
                'nullable',
                'string',
                'max:3000',
                'required_if:is_previously_lodged,1',
            ],
            'lodged_with_other_agency' => ['required', 'boolean'],
            'other_agency_name' => [
                'nullable',
                'string',
                'max:255',
                'required_if:lodged_with_other_agency,1',
            ],
            'description' => ['required', 'string', 'min:20', 'max:3000'],
            'location_description' => ['nullable', 'string', 'max:255'],
            'incident_date' => ['nullable', 'date'],
            'people_involved' => ['nullable', 'string', 'max:3000'],
            'requested_resolution' => ['nullable', 'string', 'max:3000'],
            'latitude' => ['nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180'],
            'location_accuracy_meters' => ['nullable', 'integer', 'min:0', 'max:100000'],
            'preferred_language' => ['nullable', 'in:en,st'],
            'is_anonymous' => ['required', 'boolean'],
            'complainant_acknowledged' => ['required', 'accepted'],
            'ai_duplicate_check_consent' => ['sometimes', 'boolean'],
            'similar_grievance_confirmed' => ['sometimes', 'boolean'],
            'complainant_signature_name' => ['nullable', 'string', 'max:255'],
            'complainant_signature_date' => ['required', 'date'],
            'contact_name' => ['nullable', 'string', 'max:255'],
            'contact_phone' => ['exclude_if:is_anonymous,1', 'nullable', 'string', 'max:20', 'regex:/^\+266\s?[0-9]{8}$/'],
            'contact_email' => ['nullable', 'email', 'max:150'],
            'complainant_title' => ['nullable', 'string', 'in:Mr,Mrs,Ms,Miss,Other', 'max:30'],
            'complainant_first_name' => ['nullable', 'string', 'max:100'],
            'complainant_surname' => ['nullable', 'string', 'max:100'],
            'complainant_address' => ['nullable', 'string', 'max:2000'],
            'complainant_postcode' => ['nullable', 'string', 'max:20'],
            'complainant_mobile_phone' => ['exclude_if:is_anonymous,1', 'nullable', 'string', 'max:30', 'regex:/^\+266\s?[0-9]{8}$/'],
            'preferred_contact_method' => ['nullable', 'in:mobile,phone,letter,email'],
            'metadata' => ['nullable', 'array'],
            'metadata.*' => ['nullable', 'string', 'max:255'],
            'attachments' => ['nullable', 'array', 'max:5'],
            'attachments.*' => ['file', 'max:20480', 'mimes:jpg,jpeg,png,webp,heic,pdf,doc,docx,xls,xlsx,mp3,wav,m4a,mp4,mov,avi'],
            'captcha_token' => ['nullable', 'string', 'max:2048'],
            'captcha_challenge_id' => ['nullable', 'string', 'max:50'],
            'captcha_answer' => ['nullable', 'string', 'max:20'],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $v) {
            if (! $this->boolean('is_anonymous')) {
                foreach ([
                    'complainant_title' => 'Select a title.',
                    'complainant_first_name' => 'Enter your first name.',
                    'complainant_address' => 'Enter your address.',
                ] as $field => $message) {
                    if (! $this->filled($field) && ! $v->errors()->has($field)) {
                        $v->errors()->add($field, $message);
                    }
                }
            }

            if (! $this->boolean('is_anonymous')
                && ! $this->filled('contact_phone')
                && ! $this->filled('complainant_mobile_phone')
                && ! $this->filled('contact_email')) {
                $v->errors()->add('contact_phone', 'Provide a phone number, mobile number or email so an officer can reach you.');
            }
        });
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'is_anonymous' => $this->boolean('is_anonymous'),
            'is_previously_finalized' => $this->boolean('is_previously_finalized'),
        ]);
    }
}
