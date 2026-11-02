<?php

namespace Modules\Report\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class InvestigationReportRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can($this->isMethod('post')
            ? 'investigation_reports.create'
            : 'investigation_reports.edit') ?? false;
    }

    public function rules(): array
    {
        return [
            'grievance_id' => ['required', 'integer', 'exists:grievances,id'],
            'investigating_officer_name' => ['required', 'string', 'max:255'],
            'report_date' => ['required', 'date'],
            'grievance_details' => ['required', 'string', 'max:20000'],
            'investigation_process' => ['required', 'string', 'max:30000'],
            'review_details' => ['required', 'string', 'max:30000'],
            'finding' => ['required', Rule::in(['upheld', 'partially_upheld', 'rejected'])],
            'proposed_resolution' => [
                Rule::requiredIf(in_array($this->input('finding'), ['upheld', 'partially_upheld'], true)),
                'nullable',
                'string',
                'max:30000',
            ],
        ];
    }
}
