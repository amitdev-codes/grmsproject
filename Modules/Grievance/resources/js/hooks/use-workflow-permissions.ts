// hooks/use-workflow-permissions.ts
import { usePage } from '@inertiajs/react';
import type { Grievance } from '@modules/Grievance/pages/Grievances/columns';
import type { WorkflowStep } from '../types/grievance';
const OFFICER_STEPS = ['prepare_resolution', 'investigation', 'acknowledge'];

export function useWorkflowPermissions(
    grievance: Grievance,
    workflowStep: WorkflowStep | null,
) {
    const page = usePage();
    const user = page.props.auth.user;
    const roles =
        user?.role_names?.split(',').map((r: string) => r.trim()) ?? [];
    const actionType = workflowStep?.action_type ?? '';
    const isAssignedOfficer = grievance.assigned_officer_id === user?.id;

    const isWorkflowApprover =
        !!workflowStep &&
        ((workflowStep.approver_user_id !== null &&
            workflowStep.approver_user_id === user?.id) ||
            (workflowStep.approver_user_id === null &&
                !!workflowStep.role_name &&
                roles.includes(workflowStep.role_name)) ||
            (OFFICER_STEPS.includes(actionType) && isAssignedOfficer));

    const canOperateWorkflow =
        isWorkflowApprover &&
        !['rejected', 'closed'].includes(grievance.status) &&
        (grievance.status !== 'resolved' || actionType === 'monitoring') &&
        (!OFFICER_STEPS.includes(actionType) || isAssignedOfficer) &&
        (actionType !== 'review' ||
            workflowStep?.role_name !== 'Helpdesk Officer' ||
            isAssignedOfficer);

    return { canOperateWorkflow };
}
