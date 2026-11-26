// components/review/tabs/investigation-tab.tsx
import { Panel } from '@/components/layout/panel';
import { TabsContent } from '@/components/ui/tabs';
import { useTranslation } from '@/hooks/use-translation';
import { useWorkflowForm } from '../../../context/workflow-form-context';
import { InvestigationEditor } from '../../review/investigation-editor';
import { ActivityCard } from '../../shared/activity-card';
import { LevelOneSummary } from '../level-one-summary';

export function InvestigationTab() {
    const { t } = useTranslation();
    const {
        savedActivities,
        isCommunicationOfficerStep,
        canSubmitWorkflow,
        actionType,
        form,
    } = useWorkflowForm();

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
            {!isCommunicationOfficerStep && <LevelOneSummary />}

            {savedActivities.length > 0 && (
                <Panel title={t('Dated investigation activity history')}>
                    <div className="divide-y">
                        {savedActivities.map((activity) => (
                            <ActivityCard
                                key={activity.key}
                                idPrefix={`saved_activity_${activity.key}`}
                                activity={activity}
                                documentsLabel={t('Supporting documents')}
                                header={
                                    <div className="flex flex-wrap justify-between gap-2">
                                        <strong>{activity.date}</strong>
                                        <span className="text-muted-foreground">
                                            {activity.saved_by || t('Staff')} ·{' '}
                                            {new Date(
                                                activity.saved_at,
                                            ).toLocaleString()}
                                        </span>
                                    </div>
                                }
                            />
                        ))}
                    </div>
                </Panel>
            )}

            {showPanel && (
                <Panel
                    title={
                        actionType === 'investigation'
                            ? t('Investigation details and outcome')
                            : t('Corrective action')
                    }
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
