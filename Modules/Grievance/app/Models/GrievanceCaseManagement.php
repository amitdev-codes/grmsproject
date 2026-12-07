<?php

namespace Modules\Grievance\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class GrievanceCaseManagement extends Model
{
    protected $table = 'grievance_case_managements';

    protected $fillable = [
        'grievance_id',
        'resolution_route',
        'complainant_acknowledged',
        'signature_available',
        'signature_unavailable_reason',
        'complainant_signature_date',
        'responsible_manager_id',
        'case_received_at',
        'lodged_via',
        'registered_on_register',
        'registration_not_done_reason',
        'grievance_type',
        'nature_of_grievance',
        'nature_other',
        'relevant_manager',
        'is_appropriate_division_section',
        'referred_to_appropriate_section',
        'section_referral_date',
        'section_referral_reason',
        'allocated_investigator_id',
        'investigator_allocated_at',
        'allocation_notes',
        'approval_status',
        'approval_not_approved_reason',
        'approval_decision',
        'approved_by',
        'approved_at',
        'acknowledgement_date',
        'proposed_timeframe',
        'proposed_resolution_due_date',
        'sufficient_information',
        'additional_information_required',
        'additional_information_requested_at',
        'investigation_strategy',
        'investigation_strategy_other',
        'investigation_stages',
        'recommendations',
        'recommendation_other',
        'recommendation_description',
        'decision_communicated_at',
        'complainant_satisfied',
        'external_review_advised',
        'external_review_requested',
        'referral_authority',
        'referral_date',
        'register_updated',
        'register_update_reason',
        'register_notes',
        'informal_outcome',
        'informal_resolution_satisfied',
        'informal_recorded_at',
        'updated_by',
    ];

    protected function casts(): array
    {
        return [
            'complainant_acknowledged' => 'boolean',
            'signature_available' => 'boolean',
            'complainant_signature_date' => 'date:Y-m-d',
            'case_received_at' => 'date:Y-m-d',
            'registered_on_register' => 'boolean',
            'is_appropriate_division_section' => 'boolean',
            'referred_to_appropriate_section' => 'boolean',
            'section_referral_date' => 'date:Y-m-d',
            'investigator_allocated_at' => 'datetime',
            'approval_status' => 'boolean',
            'approved_at' => 'datetime',
            'acknowledgement_date' => 'date:Y-m-d',
            'proposed_resolution_due_date' => 'date:Y-m-d',
            'sufficient_information' => 'boolean',
            'additional_information_requested_at' => 'date:Y-m-d',
            'investigation_strategy' => 'array',
            'recommendations' => 'array',
            'decision_communicated_at' => 'date:Y-m-d',
            'complainant_satisfied' => 'boolean',
            'external_review_advised' => 'boolean',
            'external_review_requested' => 'boolean',
            'referral_date' => 'date:Y-m-d',
            'register_updated' => 'boolean',
            'informal_resolution_satisfied' => 'boolean',
            'informal_recorded_at' => 'date:Y-m-d',
        ];
    }

    /** @return BelongsTo<Grievance, $this> */
    public function grievance(): BelongsTo
    {
        return $this->belongsTo(Grievance::class);
    }

    /** @return BelongsTo<User, $this> */
    public function responsibleManager(): BelongsTo
    {
        return $this->belongsTo(User::class, 'responsible_manager_id');
    }

    /** @return BelongsTo<User, $this> */
    public function allocatedInvestigator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'allocated_investigator_id');
    }

    /** @return BelongsTo<User, $this> */
    public function approvedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }
}
