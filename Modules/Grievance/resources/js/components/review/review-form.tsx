// components/review/review-form.tsx
import { FormLayout } from '@/components/form-layout';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import { statusLabel, statusVariant } from '@/types/grievance-status';
import {
    Activity,
    ClipboardList,
    FileText,
    FileWarning,
    GitBranch,
    History,
    ShieldCheck,
    Tag,
    UserRound,
} from 'lucide-react';
import type { ReactNode } from 'react';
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
                <div className="col-span-full space-y-2">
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

/* ------------------------------------------------------------------ */
/* Compact header: identity on the left, case state on the right,      */
/* a quiet dashed rule fills the gap between them (desktop only).      */
/* ------------------------------------------------------------------ */

const priorityDot: Record<string, string> = {
    urgent: 'bg-red-500',
    high: 'bg-orange-500',
    normal: 'bg-sky-500',
    medium: 'bg-sky-500',
    low: 'bg-slate-400',
};

function Meta({
    icon,
    label,
    children,
    className,
    valueClassName,
    title,
}: {
    icon?: ReactNode;
    label: string;
    children: ReactNode;
    className?: string;
    valueClassName?: string;
    title?: string;
}) {
    return (
        <div
            className={cn(
                'flex min-w-0 items-center gap-1.5 text-xs whitespace-nowrap',
                className,
            )}
        >
            {icon}
            <span className="font-semibold text-foreground/80">{label}:</span>
            <span
                title={title}
                className={cn(
                    'min-w-0 font-normal text-foreground',
                    valueClassName ?? 'truncate',
                )}
            >
                {children}
            </span>
        </div>
    );
}

function ReviewHeader() {
    const { t } = useTranslation();
    const { grievance, workflowStep } = useWorkflowForm();

    const movedTo =
        grievance.current_workflow_step?.pending_with ||
        grievance.assigned_officer?.name ||
        [grievance.division?.name, grievance.section?.name]
            .filter(Boolean)
            .join(' / ');

    const priority = (grievance.priority || 'normal').toString();
    const mainRef = grievance.reference_no ?? grievance.tracking_no;
    const showTracking = !!grievance.reference_no && !!grievance.tracking_no;
    const categoryCharacters = Array.from(grievance.category?.name_en ?? '');
    const categoryName = categoryCharacters.join('');
    const categoryNeedsTooltip = categoryCharacters.length > 25;

    return (
        <Card className="w-full overflow-hidden border-border/80 py-0 shadow-sm">
            <CardContent className="flex flex-col gap-2 px-3 py-2 lg:flex-row lg:items-center lg:gap-4">
                {/* LEFT: who is this case */}
                <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
                    <div className="flex items-center gap-1.5 whitespace-nowrap">
                        <span className="text-xs font-semibold text-foreground/80">
                            {t(
                                grievance.reference_no
                                    ? 'Grievance reference'
                                    : 'Tracking number',
                            )}
                        </span>
                        <span className="rounded bg-primary/10 px-1.5 py-0.5 font-mono text-sm leading-tight font-bold text-primary">
                            {mainRef}
                        </span>
                    </div>

                    {showTracking && (
                        <div className="flex items-center gap-1.5 whitespace-nowrap">
                            <span className="text-xs font-semibold text-foreground/80">
                                {t('Tracking number')}
                            </span>
                            <span className="rounded border bg-background px-1.5 py-0.5 font-mono text-xs leading-tight font-semibold">
                                {grievance.tracking_no}
                            </span>
                        </div>
                    )}

                    {categoryName && (
                        <Meta
                            icon={
                                <Tag className="size-3 text-muted-foreground" />
                            }
                            label={t('Category')}
                            className="max-w-56"
                            title={
                                categoryNeedsTooltip
                                    ? categoryName
                                    : undefined
                            }
                        >
                            {categoryNeedsTooltip
                                ? `${categoryCharacters
                                      .slice(0, 25)
                                      .join('')}…`
                                : categoryName}
                        </Meta>
                    )}
                </div>

                {/* CENTER: compact gap, only on large screens */}
                <div
                    aria-hidden="true"
                    className="hidden h-px min-w-6 flex-1 border-t border-dashed border-border lg:block"
                />

                {/* RIGHT: where is this case now */}
                <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 border-t pt-2 lg:justify-end lg:border-t-0 lg:pt-0">
                    <Badge
                        className="h-5 px-1.5"
                        variant={statusVariant(grievance.status)}
                    >
                        {statusLabel(grievance.status)}
                    </Badge>

                    <div className="flex items-center gap-1.5 text-xs whitespace-nowrap">
                        <span
                            className={cn(
                                'size-2 rounded-full',
                                priorityDot[priority.toLowerCase()] ??
                                    'bg-slate-400',
                            )}
                        />
                        <span className="font-medium capitalize">
                            {t(priority)}
                        </span>
                    </div>

                    <Meta
                        icon={
                            <GitBranch className="size-3 text-muted-foreground" />
                        }
                        label={t('Step')}
                        className="max-w-56"
                    >
                        {t(workflowStep?.name ?? 'Workflow step unavailable')}
                    </Meta>

                    {movedTo && (
                        <Meta
                            icon={
                                <UserRound className="size-3 text-muted-foreground" />
                            }
                            label={t('With')}
                            className="max-w-64"
                            valueClassName="whitespace-normal break-words"
                        >
                            {movedTo}
                        </Meta>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
