// components/review/steps/step-fields.tsx
import { useWorkflowForm } from '../../../context/workflow-form-context';
import { AcknowledgeStep } from './acknowledge-step';
import { AllocateDivisionStep } from './allocate-division-step';
import { AllocateSectionStep } from './allocate-section-step';
import { ApprovalStages } from './approval-stages';
import { CommunicationAssignStep } from './communication-assign-step';
import { FindingFields } from './finding-fields';
import { HelpdeskReviewStep } from './helpdesk-review-step';
import { InformalResolutionStep } from './informal-resolution-step';
import { OfficerAssignStep } from './officer-assign-step';
import { PrepareResolutionStep } from './prepare-resolution-step';
import { ScreenAllocateStep } from './screen-allocate-step';

const APPROVAL_STAGE_TYPES = [
    'final_approval',
    'decision_approval',
    'closure',
    'escalation',
    'monitoring',
];

export function StepFields() {
    const { actionType, isCommunicationOfficerStep, workflowStep, form } =
        useWorkflowForm();
    const decision = form.data.workflow_decision;
    const approving = decision === 'approve';

    return (
        <>
            {decision === 'record_finding' && <FindingFields />}

            {actionType === 'allocate_division' && <AllocateDivisionStep />}
            {actionType === 'allocate_section' && <AllocateSectionStep />}
            {actionType === 'informal_resolution' && approving && (
                <InformalResolutionStep />
            )}
            {actionType === 'assign_officer' &&
                isCommunicationOfficerStep &&
                approving && <CommunicationAssignStep />}
            {actionType === 'assign_officer' && !isCommunicationOfficerStep && (
                <OfficerAssignStep />
            )}
            {actionType === 'review' &&
                workflowStep?.role_name === 'Helpdesk Officer' &&
                approving && <HelpdeskReviewStep />}
            {actionType === 'screen_allocate' && <ScreenAllocateStep />}
            {actionType === 'acknowledge' &&
                ['approve', 'acknowledge'].includes(decision) && (
                    <AcknowledgeStep />
                )}
            {actionType === 'prepare_resolution' && <PrepareResolutionStep />}
            {APPROVAL_STAGE_TYPES.includes(actionType) && <ApprovalStages />}
        </>
    );
}
