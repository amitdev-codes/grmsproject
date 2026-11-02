<?php

namespace Modules\Grievance\Http\Requests;

use Carbon\Carbon;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;
use Modules\Grievance\Models\Grievance;

class StoreGrievanceDelayNoticeRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();

        if (! $user || ! $user->hasAnyRole([
            'Super Admin', 'Admin', 'IT Admin', 'RD Officer', 'Helpdesk Officer',
        ])) {
            return false;
        }

        return $user->hasRole('Admin') || $user->can('grievance_delay_notices.manage');
    }

    public function rules(): array
    {
        return [
            'investigating_officer_name' => ['required', 'string', 'max:255'],
            'acknowledgement_date' => ['required', 'date'],
            'reason' => ['required', 'string', 'max:5000'],
            'revised_due_at' => ['required', 'date', 'after_or_equal:today'],
            'communicated_at' => ['required', 'date', 'before_or_equal:today'],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            /** @var Grievance $grievance */
            $grievance = $this->route('grievance');
            if ($validator->errors()->has('revised_due_at')) {
                return;
            }

            $previousDueAt = $grievance->resolution_due_at
                ?? $grievance->caseManagement?->proposed_resolution_due_date
                ?? $grievance->sla_due_at;

            if ($previousDueAt && $this->filled('revised_due_at')
                && Carbon::parse($this->input('revised_due_at'))->lessThanOrEqualTo($previousDueAt)) {
                $validator->errors()->add(
                    'revised_due_at',
                    'The revised due date must be later than the current due date.',
                );
            }
        });
    }
}
