// utils/initial-values.ts
import type { Grievance } from '@modules/Grievance/pages/Grievances/columns';
import type {
    WorkflowAction,
    WorkflowDecision,
    WorkflowStep,
} from '../types/grievance';
import { todayIso } from './dates';

/** Fields that are just "whatever was saved on the case". */
const PASS_THROUGH = [
    'informal_outcome',
    'case_received_at',
    'external_review_requested',
    'referral_authority',
    'referral_date',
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
    'allocation_notes',
    'approval_status',
    'approval_not_approved_reason',
    'approval_decision',
    'proposed_timeframe',
    'proposed_resolution_due_date',
    'sufficient_information',
    'additional_information_required',
    'additional_information_requested_at',
    'investigation_stages',
    'recommendations',
    'recommendation_other',
    'recommendation_description',
    'complainant_satisfied',
    'external_review_advised',
    'register_updated',
    'register_update_reason',
    'register_notes',
    'complainant_acknowledged',
    'signature_available',
    'signature_unavailable_reason',
] as const;

/** Fields that start empty on every visit. */
const BLANK = [
    'severity',
    'repeat_case',
    'requested_remedy',
    'corrective_action',
    'action_owner',
    'action_due_at',
    'acceptance',
    'satisfaction_rating',
    'monitoring_notes',
    'finding',
    'investigation_outcome',
    'not_resolved_reason',
    'resolution_description',
] as const;

/** Fields that fall back to today's date. */
const DATE_DEFAULTS = [
    'acknowledgement_date',
    'decision_communicated_at',
    'complainant_signature_date',
] as const;

export function buildWorkflowData(
    caseValue: (field: string) => string,
    grievance: Grievance,
    assignmentAction?: WorkflowAction,
): Record<string, string> {
    const today = todayIso();

    return {
        ...Object.fromEntries(PASS_THROUGH.map((f) => [f, caseValue(f)])),
        sufficient_information: caseValue('sufficient_information') || '1',
        ...Object.fromEntries(BLANK.map((f) => [f, ''])),
        ...Object.fromEntries(
            DATE_DEFAULTS.map((f) => [f, caseValue(f) || today]),
        ),
        registration_outcome:
            caseValue('registration_outcome') || 'not_resolved',
        lodged_via: caseValue('lodged_via') || grievance.channel?.code || '',
        project_category:
            caseValue('project_category') ||
            grievance.project?.project_type?.category ||
            '',
        priority:
            grievance.priority === 'normal'
                ? 'medium'
                : (grievance.priority ?? 'medium'),
        assignment_date:
            caseValue('assignment_date') ||
            assignmentAction?.created_at.slice(0, 10) ||
            today,
        finding_date: today,
    };
}

export function initialDecision(
    grievance: Grievance,
    workflowStep: WorkflowStep | null,
): WorkflowDecision {
    const type = workflowStep?.action_type ?? '';

    if (type === 'informal_resolution') {
        return 'reject';
    }

    if (
        type === 'acknowledge' ||
        (grievance.status === 'assigned_officer' &&
            ['prepare_resolution', 'investigation'].includes(type))
    ) {
        return 'acknowledge';
    }

    return 'approve';
}
