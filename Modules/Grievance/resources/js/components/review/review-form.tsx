// components/review/review-form.tsx
import { FormLayout } from '@/components/form-layout';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTranslation } from '@/hooks/use-translation';
import { statusLabel, statusVariant } from '@/types/grievance-status';
import {
    Activity,
    ClipboardList,
    FileText,
    FileWarning,
    GitBranch,
    History,
    ShieldCheck,
} from 'lucide-react';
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
import { ResolutionTab } from './tabs/resolution-tab';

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
            : canSubmitWorkflow && actionType === 'prepare_resolution'
              ? 'resolution'
              : canSubmitWorkflow
                ? 'action'
                : 'overview';
    const reviewTabs = [
        { value: 'overview', label: t('Overview'), icon: ClipboardList },
        { value: 'documents', label: t('Documents'), icon: FileText },
        { value: 'history', label: t('History'), icon: History },
        ...(!readOnly
            ? [
                  {
                      value: 'investigation',
                      label: t('Investigation'),
                      icon: Activity,
                  },
              ]
            : []),
        { value: 'resolution', label: t('Resolution'), icon: ShieldCheck },
        { value: 'action', label: t('Action'), icon: GitBranch },
    ];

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
                <div className="col-span-full space-y-3">
                    <ReviewHeader />

                    <Tabs defaultValue={defaultTab} className="w-full">
                        <TabsList className="grievance-workflow-tabs h-auto w-full flex-wrap justify-start gap-1 overflow-visible rounded-lg border p-1 md:h-10 md:flex-nowrap md:overflow-x-auto">
                            {reviewTabs.map(({ value, label, icon: Icon }) => (
                                <TabsTrigger
                                    key={value}
                                    value={value}
                                    className="group h-8 shrink-0 gap-1.5 rounded-md px-3 text-xs sm:text-sm"
                                >
                                    <Icon className="size-3.5 text-muted-foreground group-data-[state=active]:text-primary" />
                                    {label}
                                </TabsTrigger>
                            ))}
                        </TabsList>

                        <OverviewTab />
                        <DocumentsTab />
                        <HistoryTab />
                        {!readOnly && <InvestigationTab />}
                        <ResolutionTab />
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
        <div className="flex flex-wrap items-center gap-1.5 border-b pb-2">
            <div className="mr-auto min-w-0 pr-2">
                <p className="text-xs font-medium text-muted-foreground">
                    {grievance.reference_no
                        ? t('Grievance reference')
                        : t('Tracking number')}
                </p>
                <h2 className="font-mono text-base font-semibold">
                    {grievance.reference_no ?? grievance.tracking_no}
                </h2>
                {grievance.reference_no && grievance.tracking_no && (
                    <p className="mt-0.5 text-xs text-muted-foreground">
                        {t('Tracking number')}:{' '}
                        <span className="font-mono font-medium text-foreground">
                            {grievance.tracking_no}
                        </span>
                    </p>
                )}
            </div>
            <Badge className="h-6" variant={statusVariant(grievance.status)}>
                {statusLabel(grievance.status)}
            </Badge>
            <Badge className="h-6" variant="outline">
                {t(workflowStep?.name ?? 'Workflow step unavailable')}
            </Badge>
            {grievance.category?.name_en && (
                <Badge className="h-6" variant="secondary">
                    {grievance.category.name_en}
                </Badge>
            )}
            {grievance.division?.name && (
                <Badge className="h-6" variant="outline">
                    {grievance.division.name}
                </Badge>
            )}
            {grievance.section?.name && (
                <Badge className="h-6" variant="outline">
                    {grievance.section.name}
                </Badge>
            )}
            <Badge
                className="h-6"
                variant={
                    grievance.priority === 'high' ? 'destructive' : 'secondary'
                }
            >
                {t(grievance.priority || 'normal')}
            </Badge>
        </div>
    );
}
