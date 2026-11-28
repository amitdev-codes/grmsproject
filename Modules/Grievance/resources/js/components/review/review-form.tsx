// components/review/review-form.tsx
import { FormLayout } from '@/components/form-layout';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTranslation } from '@/hooks/use-translation';
import { statusLabel, statusVariant } from '@/types/grievance-status';
import { FileWarning } from 'lucide-react';
import { route } from 'ziggy-js';
import {
    WorkflowFormContext,
    useWorkflowForm,
} from '../../context/workflow-form-context';
import type { WorkflowFormContextValue } from '../../context/workflow-form-context';
import { useAssignmentOptions } from '../../hooks/use-assignment-options';
import { useWorkflowFormState } from '../../hooks/use-workflow-form-state';
import { useWorkflowPermissions } from '../../hooks/use-workflow-permissions';
import type { ReviewFormProps } from '../../types/grievance';
import { ActionTab } from './tabs/action-tab';
import { DocumentsTab } from './tabs/documents-tab';
import { HistoryTab } from './tabs/history-tab';
import { InvestigationTab } from './tabs/investigation-tab';
import { OverviewTab } from './tabs/overview-tab';

export default function ReviewForm({
    grievance,
    channels,
    projectTypes = [],
    projects = [],
    roleOptions = [],
    divisions,
    sections,
    offices = [],
    officers = [],
    workflowStep = null,
    workflowActions = [],
    resolutionDraft = null,
    readOnly = false,
}: ReviewFormProps) {
    const { t } = useTranslation();
    const { canOperateWorkflow } = useWorkflowPermissions(
        grievance,
        workflowStep,
    );
    const {
        form,
        caseValue,
        setWd,
        submitAction,
        saveInvestigationActivities,
        submitting,
        savedActivities,
    } = useWorkflowFormState({
        grievance,
        workflowStep,
        workflowActions,
        resolutionDraft,
        offices,
    });
    const options = useAssignmentOptions({
        data: form.data,
        divisions,
        sections,
        officers,
        offices,
        workflowStep,
    });

    const actionType = workflowStep?.action_type ?? '';
    const canSubmitWorkflow = !readOnly && canOperateWorkflow && !!workflowStep;

    const ctx: WorkflowFormContextValue = {
        grievance,
        channels,
        offices,
        officers,
        projectTypes,
        projects,
        roleOptions,
        workflowStep,
        workflowActions,
        resolutionDraft,
        savedActivities,
        form,
        wd: form.data.workflow_data,
        setWd,
        caseValue,
        actionType,
        canSubmitWorkflow,
        isCommunicationOfficerStep:
            workflowStep?.role_name === 'Communication Officer',
        isInitialAcknowledgement:
            actionType === 'acknowledge' ||
            (grievance.status === 'assigned_officer' &&
                actionType === 'prepare_resolution'),
        options,
        submitAction,
        saveInvestigationActivities,
        submitting,
    };

    const defaultTab =
        !readOnly && actionType === 'investigation'
            ? 'investigation'
            : canSubmitWorkflow
              ? 'action'
              : 'overview';

    return (
        <WorkflowFormContext.Provider value={ctx}>
            <FormLayout
                title={t(readOnly ? 'Grievance details' : 'Review grievance')}
                description={t(
                    readOnly
                        ? 'Full record and workflow history for case :ref.'
                        : 'Case :ref · original intake details are read-only.',
                    {
                        ref: grievance.reference_no ?? '',
                    },
                )}
                breadcrumbs={[
                    {
                        label: t('Grievances'),
                        icon: FileWarning,
                        href: route('grievances.index'),
                    },
                    {
                        label: t(
                            readOnly ? 'Grievance details' : 'Review grievance',
                        ),
                    },
                ]}
                onSubmit={(e) => e.preventDefault()}
                hideFooter
                contentClassName="grid-cols-1"
            >
                <div className="col-span-full space-y-4">
                    <ReviewHeader />

                    <Tabs defaultValue={defaultTab} className="w-full">
                        <TabsList className="h-auto w-full justify-start gap-1 overflow-x-auto rounded-md border bg-background p-1">
                            {[
                                ['overview', t('Overview')],
                                ['documents', t('Documents')],
                                ['history', t('History')],
                                ...(!readOnly
                                    ? [['investigation', t('Investigation')]]
                                    : []),
                                ['action', t('Resolution & action')],
                            ].map(([value, label]) => (
                                <TabsTrigger
                                    key={value}
                                    value={value}
                                    className="shrink-0"
                                >
                                    {label}
                                </TabsTrigger>
                            ))}
                        </TabsList>

                        <OverviewTab />
                        <DocumentsTab />
                        <HistoryTab />
                        {!readOnly && <InvestigationTab />}
                        <ActionTab />
                    </Tabs>
                </div>
            </FormLayout>
        </WorkflowFormContext.Provider>
    );
}

function ReviewHeader() {
    const { t } = useTranslation();
    const { grievance, workflowStep } = useWorkflowForm();

    return (
        <div className="flex flex-wrap items-center gap-2 border-b pb-3">
            <div className="mr-auto min-w-0">
                <p className="text-xs font-medium text-muted-foreground">
                    {t('Grievance reference')}
                </p>
                <h2 className="font-mono text-lg font-semibold">
                    {grievance.reference_no}
                </h2>
            </div>
            <Badge variant={statusVariant(grievance.status)}>
                {statusLabel(grievance.status)}
            </Badge>
            <Badge variant="outline">
                {t(workflowStep?.name ?? 'Workflow step unavailable')}
            </Badge>
            {grievance.category?.name_en && (
                <Badge variant="secondary">{grievance.category.name_en}</Badge>
            )}
            {grievance.division?.name && (
                <Badge variant="outline">{grievance.division.name}</Badge>
            )}
            {grievance.section?.name && (
                <Badge variant="outline">{grievance.section.name}</Badge>
            )}
            <Badge
                variant={
                    grievance.priority === 'high' ? 'destructive' : 'secondary'
                }
            >
                {t(grievance.priority || 'normal')}
            </Badge>
        </div>
    );
}
