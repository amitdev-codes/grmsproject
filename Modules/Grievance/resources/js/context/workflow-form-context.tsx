// context/workflow-form-context.tsx
import type { InertiaFormProps } from '@inertiajs/react';
import { createContext, useContext } from 'react';
import type { Grievance } from '@modules/Grievance/pages/Grievances/columns';
import type { AssignmentOptions } from '../hooks/use-assignment-options';
import type {
    ChannelOption,
    LookupOption,
    OfficerOption,
} from '../Lookup/lookup';

import type {
    InvestigationActivity,
    ResolutionDraft,
    WorkflowAction,
    WorkflowFormValues,
    WorkflowStep,
    ProjectOption,
    ProjectTypeOption,
    RoleOption,
} from '../types/grievance';

export interface WorkflowFormContextValue {
    grievance: Grievance;
    channels: ChannelOption[];
    offices: LookupOption[];
    officers: OfficerOption[];
    projectTypes: ProjectTypeOption[];
    projects: ProjectOption[];
    roleOptions: RoleOption[];
    workflowStep: WorkflowStep | null;
    workflowActions: WorkflowAction[];
    resolutionDraft: ResolutionDraft | null;
    savedActivities: (InvestigationActivity & {
        saved_by: string | null;
        saved_at: string;
        key: string;
    })[];

    form: InertiaFormProps<WorkflowFormValues>;
    wd: Record<string, string>;
    setWd: (field: string, value: string) => void;
    caseValue: (field: string) => string;

    actionType: string;
    canSubmitWorkflow: boolean;
    isCommunicationOfficerStep: boolean;
    isInitialAcknowledgement: boolean;

    options: AssignmentOptions;
    submitAction: () => void;
    saveInvestigationActivities: () => void;
    submitting: boolean;
}

export const WorkflowFormContext =
    createContext<WorkflowFormContextValue | null>(null);

export function useWorkflowForm() {
    const ctx = useContext(WorkflowFormContext);

    if (!ctx) {
        throw new Error('useWorkflowForm must be used inside <ReviewForm>');
    }

    return ctx;
}
