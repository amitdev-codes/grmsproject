import { DataTable } from '@/components/data-table/data-table';
import IndexLayout from '@/components/index-layout';
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import type { DataTableRoutes, PaginationMeta } from '@/types/data-table';
import { GitBranch } from 'lucide-react';
import { columns } from './columns';
import type { GrievanceWorkflowStep } from './columns';

interface GrievanceWorkflowStepIndexProps {
    data: GrievanceWorkflowStep[];
    workflowSteps: GrievanceWorkflowStep[];
    meta: PaginationMeta;
}

const routes: DataTableRoutes = {
    index: 'grievance-workflow-steps.index',
    create: 'grievance-workflow-steps.create',
    edit: 'grievance-workflow-steps.edit',
    destroy: 'grievance-workflow-steps.destroy',
};

export default function GrievanceWorkflowStepIndex({
    data,
    workflowSteps,
    meta,
}: GrievanceWorkflowStepIndexProps) {
    const activeSteps = workflowSteps.filter((step) => step.is_active);

    return (
        <IndexLayout
            title="Grievance Workflow"
            breadcrumbs={[{ label: 'Grievance Workflow', icon: GitBranch }]}
        >
            <section className="space-y-4 rounded-lg border bg-card p-4 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-semibold">Live workflow</h2>
                        <p className="text-sm text-muted-foreground">
                            Active levels and their current routing, loaded from
                            the workflow configuration below.
                        </p>
                    </div>
                    <Badge variant="outline">
                        {activeSteps.length} active{' '}
                        {activeSteps.length === 1 ? 'level' : 'levels'}
                    </Badge>
                </div>
                {activeSteps.length === 0 ? (
                    <p className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
                        No active workflow levels. Add or reactivate a level
                        below.
                    </p>
                ) : (
                    <Accordion type="multiple" className="space-y-2">
                        {activeSteps.map((step, index) => {
                            const nextStep = activeSteps[index + 1];
                            const assignedTo =
                                step.approver_user?.name ??
                                step.role_name ??
                                ([
                                    'investigation',
                                    'acknowledge',
                                    'prepare_resolution',
                                ].includes(step.action_type)
                                    ? 'User assigned at previous level'
                                    : 'No role or user assigned');
                            const approvalRoute =
                                step.approval_action === 'resolve'
                                    ? 'Resolves the grievance'
                                    : step.approval_target_step
                                      ? `Routes to Level ${step.approval_target_step}`
                                      : nextStep
                                        ? `Advances to Level ${nextStep.step_number}`
                                        : 'No next active level';
                            const rejectionRoute =
                                step.rejection_action === 'return_to_step'
                                    ? `Returns to Level ${step.rejection_target_step}`
                                    : 'Rejects the grievance';

                            return (
                                <AccordionItem
                                    key={step.id}
                                    value={String(step.id)}
                                    className="rounded-lg border px-4 last:border-b"
                                >
                                    <AccordionTrigger className="gap-3 py-4 text-left hover:no-underline">
                                        <span className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                                            <Badge variant="outline">
                                                Level {step.step_number}
                                            </Badge>
                                            <span className="font-semibold">
                                                {step.name}
                                            </span>
                                            <Badge variant="secondary">
                                                {step.action_type.replaceAll(
                                                    '_',
                                                    ' ',
                                                )}
                                            </Badge>
                                            <span className="text-sm font-normal text-muted-foreground">
                                                {assignedTo}
                                            </span>
                                        </span>
                                    </AccordionTrigger>
                                    <AccordionContent className="pb-4">
                                        {step.description && (
                                            <p className="mb-3 text-sm text-muted-foreground">
                                                {step.description}
                                            </p>
                                        )}
                                        <div className="grid gap-3 rounded-md bg-muted/40 p-3 text-sm sm:grid-cols-2">
                                            <p>
                                                <span className="font-medium">
                                                    On approval:{' '}
                                                </span>
                                                {approvalRoute}
                                            </p>
                                            <p>
                                                <span className="font-medium">
                                                    On rejection:{' '}
                                                </span>
                                                {rejectionRoute}
                                            </p>
                                        </div>
                                    </AccordionContent>
                                </AccordionItem>
                            );
                        })}
                    </Accordion>
                )}
            </section>
            <DataTable<GrievanceWorkflowStep, unknown>
                columns={columns}
                data={data}
                meta={meta}
                routes={routes}
                title="Grievance Workflow"
                description="Configure the review, approval, rejection, and resolution steps used for grievances."
                searchPlaceholder="Search by step or role…"
                resourceLabel="New Workflow Step"
                defaultSort="step_number"
                defaultOrder="asc"
                getRowLabel={(row) => `Level ${row.step_number}: ${row.name}`}
            />
        </IndexLayout>
    );
}
