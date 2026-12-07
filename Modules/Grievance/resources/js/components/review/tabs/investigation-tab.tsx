// components/review/tabs/investigation-tab.tsx
import { Panel } from '@/components/layout/panel';
import { Button } from '@/components/ui/button';
import { TabsContent } from '@/components/ui/tabs';
import { ClipboardCheck } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import { useWorkflowForm } from '../../../context/workflow-form-context';
import { InvestigationEditor } from '../../review/investigation-editor';
import { ActivityCard } from '../../shared/activity-card';
import { SectionHeading } from './section-heading';

export function InvestigationTab() {
    const { t } = useTranslation();
    const { savedActivities, canSubmitWorkflow, actionType, form } =
        useWorkflowForm();

    const decision = form.data.workflow_decision;
    const showForm =
        canSubmitWorkflow &&
        ['prepare_resolution', 'investigation'].includes(actionType) &&
        (decision === 'approve' ||
            (actionType === 'investigation' && decision === 'record_finding'));
    const showPanel =
        canSubmitWorkflow && (showForm || actionType === 'investigation');

    return (
        <TabsContent value="investigation" className="mt-4 space-y-4">
            {actionType === 'investigation' && savedActivities.length > 0 && (
                <Panel
                    title={
                        <SectionHeading icon={ClipboardCheck}>
                            {t('Your investigation activities')}
                        </SectionHeading>
                    }
                    description={
                        canSubmitWorkflow && actionType === 'investigation'
                            ? t(
                                  'Editing a saved activity adds a revised record and preserves the original for audit history.',
                              )
                            : undefined
                    }
                    className="grievance-review-surface-cyan"
                >
                    <div className="space-y-2">
                        {savedActivities.map((activity) => (
                            <article
                                key={activity.key}
                                className="rounded-md border border-sky-200/80 bg-sky-50/50 px-3 py-2 dark:border-sky-900 dark:bg-sky-950/20"
                            >
                                <ActivityCard
                                    idPrefix={`saved_activity_${activity.key}`}
                                    activity={activity}
                                    documentsLabel={t('Supporting documents')}
                                    header={
                                        <div className="flex flex-wrap justify-between gap-2">
                                            <strong>{activity.date}</strong>
                                            <span className="flex items-center gap-2 text-muted-foreground">
                                                {activity.saved_by ||
                                                    t('Staff')}{' '}
                                                ·{' '}
                                                {new Date(
                                                    activity.saved_at,
                                                ).toLocaleString()}
                                                {canSubmitWorkflow &&
                                                    actionType ===
                                                        'investigation' && (
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() =>
                                                                form.setData(
                                                                    'investigation_activities',
                                                                    [
                                                                        {
                                                                            description:
                                                                                activity.description,
                                                                            date: activity.date,
                                                                            persons_involved:
                                                                                activity.persons_involved ??
                                                                                '',
                                                                            findings:
                                                                                activity.findings ??
                                                                                '',
                                                                            document_indexes:
                                                                                [],
                                                                            supporting_files:
                                                                                [],
                                                                        },
                                                                    ],
                                                                )
                                                            }
                                                        >
                                                            {t('Edit')}
                                                        </Button>
                                                    )}
                                            </span>
                                        </div>
                                    }
                                />
                            </article>
                        ))}
                    </div>
                </Panel>
            )}

            {actionType === 'investigation' && savedActivities.length === 0 && (
                <Panel
                    title={
                        <SectionHeading icon={ClipboardCheck}>
                            {t('Your investigation activities')}
                        </SectionHeading>
                    }
                    className="grievance-review-surface-cyan"
                    description={t(
                        'Activities recorded by other workflow levels are available in the History tab.',
                    )}
                >
                    <p className="rounded-md border border-dashed bg-muted/20 p-4 text-sm text-muted-foreground">
                        {t(
                            'You have not recorded any investigation activities at this level yet.',
                        )}
                    </p>
                </Panel>
            )}

            {showPanel && (
                <Panel
                    title={
                        <SectionHeading icon={ClipboardCheck}>
                            {actionType === 'investigation'
                                ? t('Record an investigation activity')
                                : t('Corrective action')}
                        </SectionHeading>
                    }
                    className="grievance-review-surface-cyan"
                >
                    {actionType === 'investigation' && showForm && (
                        <InvestigationEditor />
                    )}
                </Panel>
            )}

            {!canSubmitWorkflow && (
                <p className="rounded-md bg-muted/40 p-3 text-sm text-muted-foreground">
                    {t(
                        'Investigation details are available in this tab when this level is assigned to you.',
                    )}
                </p>
            )}
        </TabsContent>
    );
}
