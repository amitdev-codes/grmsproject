<?php

namespace Modules\Grievance\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreGrievanceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('grievances.create') ?? false;
    }

    public function rules(): array
    {
        return [
            'grievance_category_id' => ['required', 'exists:grievance_categories,id'],
            'channel_id' => ['required', 'exists:grievance_channels,id'],
            'district_id' => ['nullable', 'exists:districts,id'],
            'description' => ['required', 'string', 'max:2000'],
            'is_anonymous' => ['boolean'],
            'complainant_acknowledged' => ['required', 'accepted'],
            'complainant_signature_name' => ['nullable', 'string', 'max:255'],
            'complainant_signature_date' => ['required', 'date'],
            'complainant_name' => ['nullable', 'string', 'max:255'],
            'complainant_title' => ['nullable', 'string', 'max:30'],
            'complainant_first_name' => ['nullable', 'string', 'max:100'],
            'complainant_surname' => ['nullable', 'string', 'max:100'],
            'complainant_phone' => ['nullable', 'string', 'max:20'],
            'complainant_email' => ['nullable', 'email', 'max:150'],
            'complainant_address' => ['nullable', 'string', 'max:2000'],
            'complainant_postcode' => ['nullable', 'string', 'max:20'],
            'complainant_mobile_phone' => ['nullable', 'string', 'max:30'],
            'preferred_contact_method' => ['nullable', 'in:mobile,phone,letter,email'],
            'informal_resolution_attempted' => ['nullable', 'boolean'],
            'informal_resolution_details' => ['nullable', 'string', 'max:5000'],
            'is_previously_lodged' => ['nullable', 'boolean'],
            'previous_grievance_details' => ['nullable', 'string', 'max:5000'],
            'lodged_with_other_agency' => ['nullable', 'boolean'],
            'other_agency_name' => ['nullable', 'string', 'max:255'],
            'incident_date' => ['nullable', 'date'],
            'location_description' => ['nullable', 'string', 'max:2000'],
            'people_involved' => ['nullable', 'string', 'max:5000'],
            'requested_resolution' => ['nullable', 'string', 'max:5000'],
            'inbound_sms_id' => ['nullable', 'exists:inbound_sms,id'],
            'attachments' => ['nullable', 'array', 'max:10'],
            'attachments.*' => ['file', 'max:20480', 'mimes:jpg,jpeg,png,webp,pdf,mp4,mov,mp3,wav,m4a'],
        ];
    }
}
