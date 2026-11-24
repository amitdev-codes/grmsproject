<?php

namespace Modules\Grievance\Http\Requests;

use Illuminate\Contracts\Validation\Validator as ValidatorContract;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Modules\Grievance\Models\Grievance;

class SubmitGrievanceWorkflowActionRequest extends FormRequest
{
    public function authorize(): bool
    {
        $step = $this->grievance()?->currentWorkflowStep;
        $user = $this->user();

        if (! $step || ! $user || ! $step->is_active) {
            return false;
        }

        $isApprover = $step->approver_user_id
            ? $step->approver_user_id === $user->id
            : ($step->role_name && $user->hasRole($step->role_name));

        if (! $isApprover
            || (($step->action_type === 'review' && $step->role_name === 'Helpdesk Officer'
                || in_array($step->action_type, ['prepare_resolution', 'investigation', 'acknowledge'], true))
                && $this->grievance()?->assigned_officer_id !== $user->id)) {
            return false;
        }

        $permission = match ($step->action_type) {
            'allocate_division', 'allocate_section', 'screen_allocate' => 'grievances.allocate',
            'assign_officer' => 'grievances.assign',
            'prepare_resolution', 'investigation', 'final_approval', 'acknowledge', 'decision_approval' => 'grievances.resolve',
            'closure' => 'grievances.close',
            'escalation' => 'grievances.escalate',
            default => 'grievances.view',
        };

        return $user->can($permission);
    }

    public function rules(): array
    {
        /** @var Grievance $grievance */
        $grievance = $this->route('grievance');
        $step = $grievance->currentWorkflowStep;

        return [
            'decision' => ['required', Rule::in(['approve', 'reject', 'acknowledge', 'record_finding'])],
            'reason' => ['nullable', 'string', 'max:5000', 'required_if:decision,reject'],
            'division_id' => [
                Rule::requiredIf(fn (): bool => $this->input('decision') === 'approve' && in_array($step?->action_type, ['allocate_division', 'screen_allocate'], true)),
                'nullable',
                'integer',
                'exists:divisions,id',
            ],
            'section_id' => [
                Rule::requiredIf(fn (): bool => $this->input('decision') === 'approve' && in_array($step?->action_type, ['allocate_section', 'screen_allocate'], true)),
                'nullable',
                'integer',
                'exists:sections,id',
            ],
            'officer_id' => [
                Rule::requiredIf(fn (): bool => $this->input('decision') === 'approve' && in_array($step?->action_type, ['assign_officer', 'screen_allocate'], true)),
                'nullable',
                'integer',
                'exists:users,id',
            ],
            'resolution_html' => [
                Rule::requiredIf(fn (): bool => $this->input('decision') === 'approve' && in_array($step?->action_type, ['prepare_resolution', 'investigation'], true)),
                'nullable',
                'string',
                'max:50000',
            ],
            'workflow_data' => ['nullable', 'array'],
            'workflow_data.informal_outcome' => ['nullable', 'string', 'max:5000'],
            'workflow_data.severity' => ['nullable', Rule::in(['low', 'medium', 'high'])],
            'workflow_data.repeat_case' => ['nullable', 'boolean'],
            'workflow_data.requested_remedy' => ['nullable', 'string', 'max:5000'],
            'workflow_data.corrective_action' => ['nullable', 'string', 'max:5000'],
            'workflow_data.action_owner' => ['nullable', 'string', 'max:255'],
            'workflow_data.action_due_at' => ['nullable', 'date'],
            'workflow_data.acceptance' => ['nullable', 'boolean'],
            'workflow_data.satisfaction_rating' => ['nullable', 'integer', 'between:1,5'],
            'workflow_data.referral_authority' => ['nullable', 'string', 'max:255'],
            'workflow_data.referral_date' => ['nullable', 'date'],
            'workflow_data.external_review_requested' => ['nullable', 'boolean'],
            'workflow_data.monitoring_notes' => ['nullable', 'string', 'max:5000'],
            'workflow_data.case_received_at' => ['nullable', 'date'],
            'workflow_data.lodged_via' => ['nullable', Rule::in(['in_person', 'in_writing', 'verbally'])],
            'workflow_data.registered_on_register' => ['nullable', 'boolean'],
            'workflow_data.registration_not_done_reason' => ['nullable', 'string', 'max:5000'],
            'workflow_data.grievance_type' => ['nullable', Rule::in(['service_delivery', 'staff_conduct'])],
            'workflow_data.nature_of_grievance' => ['nullable', Rule::in(['administrative_decision', 'policy_procedure_practice', 'other'])],
            'workflow_data.nature_other' => ['nullable', 'string', 'max:255'],
            'workflow_data.relevant_manager' => ['nullable', 'string', 'max:255'],
            'workflow_data.is_appropriate_division_section' => ['nullable', 'boolean'],
            'workflow_data.referred_to_appropriate_section' => ['nullable', 'boolean'],
            'workflow_data.section_referral_date' => ['nullable', 'date'],
            'workflow_data.section_referral_reason' => ['nullable', 'string', 'max:5000'],
            'workflow_data.allocation_notes' => ['nullable', 'string', 'max:5000'],
            'workflow_data.approval_status' => ['nullable', 'boolean'],
            'workflow_data.approval_not_approved_reason' => ['nullable', 'string', 'max:5000'],
            'workflow_data.approval_decision' => ['nullable', 'string', 'max:5000'],
            'workflow_data.acknowledgement_date' => ['nullable', 'date'],
            'workflow_data.proposed_timeframe' => ['nullable', Rule::in(['standard', 'complex'])],
            'workflow_data.proposed_resolution_due_date' => ['nullable', 'date'],
            'workflow_data.sufficient_information' => ['nullable', 'boolean'],
            'workflow_data.additional_information_required' => ['nullable', 'string', 'max:5000'],
            'workflow_data.additional_information_requested_at' => ['nullable', 'date'],
            'workflow_data.investigation_strategy' => ['nullable', 'array'],
            'workflow_data.investigation_strategy.*' => [Rule::in([
                'meeting_with_complainant',
                'internal_review',
                'review_available_material',
                'investigation',
                'telephone_interview',
                'other',
            ])],
            'workflow_data.investigation_strategy_other' => ['nullable', 'string', 'max:255'],
            'workflow_data.investigation_stages' => ['nullable', 'string', 'max:5000'],
            'workflow_data.finding_date' => ['nullable', 'date'],
            'workflow_data.finding' => ['nullable', 'string', 'max:5000'],
            'workflow_data.recommendations' => ['nullable', 'array'],
            'workflow_data.recommendations.*' => [Rule::in([
                'written_verbal_apology',
                'explanation',
                'policy_procedure_review',
                'change_to_service',
                'staff_training',
                'other',
            ])],
            'workflow_data.recommendation_other' => ['nullable', 'string', 'max:255'],
            'workflow_data.recommendation_description' => ['nullable', 'string', 'max:5000'],
            'workflow_data.decision_communicated_at' => ['nullable', 'date'],
            'workflow_data.complainant_satisfied' => ['nullable', 'boolean'],
            'workflow_data.external_review_advised' => ['nullable', 'boolean'],
            'workflow_data.register_updated' => ['nullable', 'boolean'],
            'workflow_data.register_update_reason' => ['nullable', 'string', 'max:5000'],
            'workflow_data.register_notes' => ['nullable', 'string', 'max:5000'],
            'workflow_data.complainant_acknowledged' => ['nullable', 'boolean'],
            'workflow_data.signature_available' => ['nullable', 'boolean'],
            'workflow_data.signature_unavailable_reason' => ['nullable', 'string', 'max:5000'],
            'workflow_data.complainant_signature_date' => ['nullable', 'date'],
            'acknowledgement_document' => ['nullable', 'file', 'max:20480', 'mimes:pdf,jpg,jpeg,png,webp'],
            'documents' => ['nullable', 'array', 'max:5'],
            'documents.*' => ['file', 'max:20480', 'mimes:pdf,doc,docx,xls,xlsx,csv,jpg,jpeg,png'],
        ];
    }

    public function withValidator(ValidatorContract $validator): void
    {
        $validator->after(function (ValidatorContract $validator): void {
            $step = $this->grievance()?->currentWorkflowStep;

            if ($this->input('decision') === 'record_finding') {
                if (! $this->filled('workflow_data.finding_date')) {
                    $validator->errors()->add('workflow_data.finding_date', 'Enter the date of this finding.');
                }
                if (! $this->filled('workflow_data.finding')) {
                    $validator->errors()->add('workflow_data.finding', 'Enter the finding or action taken.');
                }

                return;
            }

            if ($step?->action_type === 'review'
                && $step->role_name === 'Helpdesk Officer'
                && $this->input('decision') === 'approve') {
                if (! $this->boolean('workflow_data.complainant_acknowledged')) {
                    $validator->errors()->add('workflow_data.complainant_acknowledged', 'Confirm the complainant reviewed the statement of truth, or return to the complainant for confirmation.');
                }

                if (! $this->filled('workflow_data.signature_available')) {
                    $validator->errors()->add('workflow_data.signature_available', 'Record whether a complainant signature is available.');
                }

                if ($this->boolean('workflow_data.signature_available')
                    && ! $this->hasFile('acknowledgement_document')) {
                    $validator->errors()->add('acknowledgement_document', 'Upload the signed grievance form before forwarding the case.');
                }

                if ($this->filled('workflow_data.signature_available')
                    && ! $this->boolean('workflow_data.signature_available')
                    && ! $this->filled('workflow_data.signature_unavailable_reason')) {
                    $validator->errors()->add('workflow_data.signature_unavailable_reason', 'Explain why a signature is not available.');
                }

                if ($this->boolean('workflow_data.signature_available')
                    && ! $this->filled('workflow_data.complainant_signature_date')) {
                    $validator->errors()->add('workflow_data.complainant_signature_date', 'Enter the date of the complainant signature.');
                }
            }

            if ($step?->action_type === 'decision_approval'
                && $this->filled('workflow_data.approval_status')
                && $this->boolean('workflow_data.approval_status') !== ($this->input('decision') === 'approve')) {
                $validator->errors()->add('workflow_data.approval_status', 'Approval status must match the selected workflow decision.');
            }

            if ($this->input('decision') !== 'approve') {
                return;
            }

            $requiredFields = match ($step?->action_type) {
                'informal_resolution' => ['workflow_data.informal_outcome'],
                'closure' => ['workflow_data.acceptance', 'workflow_data.satisfaction_rating'],
                'escalation' => ['workflow_data.external_review_requested'],
                'monitoring' => ['workflow_data.monitoring_notes'],
                default => [],
            };

            foreach ($requiredFields as $field) {
                if (! $this->filled($field)) {
                    $validator->errors()->add($field, 'This field is required for this workflow action.');
                }
            }

            if ($this->filled('workflow_data.registered_on_register')
                && ! $this->boolean('workflow_data.registered_on_register')
                && ! $this->filled('workflow_data.registration_not_done_reason')) {
                $validator->errors()->add('workflow_data.registration_not_done_reason', 'Explain why the register was not updated.');
            }

            if ($this->boolean('workflow_data.referred_to_appropriate_section')
                && ! $this->filled('workflow_data.section_referral_date')) {
                $validator->errors()->add('workflow_data.section_referral_date', 'Enter the referral date.');
            }

            if ($this->filled('workflow_data.sufficient_information')
                && ! $this->boolean('workflow_data.sufficient_information')
                && (! $this->filled('workflow_data.additional_information_required')
                    || ! $this->filled('workflow_data.additional_information_requested_at'))) {
                $validator->errors()->add('workflow_data.additional_information_required', 'Record the missing information and when it was requested.');
            }

            if ($this->filled('workflow_data.register_updated')
                && ! $this->boolean('workflow_data.register_updated')
                && ! $this->filled('workflow_data.register_update_reason')) {
                $validator->errors()->add('workflow_data.register_update_reason', 'Explain why the register was not updated.');
            }

            if ($step?->action_type === 'closure'
                && (($this->filled('workflow_data.acceptance') && ! $this->boolean('workflow_data.acceptance'))
                    || ($this->filled('workflow_data.complainant_satisfied') && ! $this->boolean('workflow_data.complainant_satisfied')))
                && ! $this->filled('workflow_data.external_review_advised')) {
                $validator->errors()->add('workflow_data.external_review_advised', 'Record whether external review options were explained.');
            }

            if ($step?->action_type === 'escalation'
                && $this->boolean('workflow_data.external_review_requested')
                && (! $this->filled('workflow_data.referral_authority')
                    || ! $this->filled('workflow_data.referral_date'))) {
                $validator->errors()->add('workflow_data.referral_authority', 'Enter the referral authority and date for the requested external review.');
            }
        });
    }

    private function grievance(): ?Grievance
    {
        $grievance = $this->route('grievance');

        return $grievance instanceof Grievance ? $grievance : null;
    }
}
