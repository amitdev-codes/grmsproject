// components/review/tabs/history-tab.tsx
import { Panel } from '@/components/layout/panel';
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { TabsContent } from '@/components/ui/tabs';
import { useTranslation } from '@/hooks/use-translation';
import { Download } from 'lucide-react';
import { useWorkflowForm } from '../../../context/workflow-form-context';
import {
    hasWorkflowValue,
    isInvestigationActivity,
} from '../../../utils/workflow';
import { ActivityCard } from '../../shared/activity-card';

export function HistoryTab() {
    const { t } = useTranslation();
    const { workflowActions } = useWorkflowForm();
    const hasDocs = workflowActions.some((a) => (a.documents ?? []).length > 0);

    return (
        <TabsContent value="history" className="mt-3">
            <Panel
                title={t('Workflow history and staff documents')}
                compact
                description={
                    hasDocs
                        ? t(
                              'Documents uploaded at previous workflow levels remain available to authorized officers.',
                          )
                        : undefined
                }
            >
                {workflowActions.length === 0 ? (
                    <p className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
                        {t(
                            'No workflow actions or staff documents have been recorded yet.',
                        )}
                    </p>
                ) : (
                    <Accordion type="multiple" className="space-y-1.5">
                        {workflowActions.map((action) => {
                            const documents = action.documents ?? [];
                            const activities = Array.isArray(
                                action.data?.investigation_activities,
                            )
                                ? action.data.investigation_activities.filter(
                                      isInvestigationActivity,
                                  )
                                : [];

                            return (
                                <AccordionItem
                                    key={action.id}
                                    value={String(action.id)}
                                    className="rounded-md border px-3 last:border-b"
                                >
                                    <AccordionTrigger className="gap-3 py-2 text-left hover:no-underline">
                                        <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-2">
                                            <span className="min-w-0">
                                                <span className="block truncate font-medium">
                                                    {action.from_step ||
                                                        action.to_step ||
                                                        t('Workflow action')}
                                                </span>
                                                <span className="text-xs text-muted-foreground">
                                                    {action.actor ?? t('Staff')}{' '}
                                                    · {t('Recorded')}{' '}
                                                    {new Date(
                                                        action.created_at,
                                                    ).toLocaleString()}
                                                </span>
                                            </span>
                                            <Badge variant="outline">
                                                {t(action.decision)}
                                            </Badge>
                                            {documents.length > 0 && (
                                                <Badge variant="secondary">
                                                    {documents.length}{' '}
                                                    {t(
                                                        documents.length === 1
                                                            ? 'document'
                                                            : 'documents',
                                                    )}
                                                </Badge>
                                            )}
                                        </span>
                                    </AccordionTrigger>

                                    <AccordionContent className="space-y-4 pb-3">
                                        {action.from_step &&
                                            action.to_step &&
                                            action.to_step !==
                                                action.from_step && (
                                                <p className="text-sm">
                                                    <span className="font-medium">
                                                        {t('Case handed over')}:
                                                    </span>{' '}
                                                    {action.from_step} →{' '}
                                                    {action.to_step}
                                                </p>
                                            )}

                                        {action.handover && (
                                            <div className="grid gap-2 rounded-md bg-muted/40 p-2.5 text-sm sm:grid-cols-3">
                                                <p>
                                                    <span className="font-medium">
                                                        {t('Sent to')}:
                                                    </span>{' '}
                                                    {action.handover.user}
                                                </p>
                                                <p>
                                                    <span className="font-medium">
                                                        {t('Role')}:
                                                    </span>{' '}
                                                    {action.handover.role}
                                                </p>
                                                {action.handover.project && (
                                                    <p>
                                                        <span className="font-medium">
                                                            {t('Project')}:
                                                        </span>{' '}
                                                        {
                                                            action.handover
                                                                .project
                                                        }
                                                    </p>
                                                )}
                                            </div>
                                        )}

                                        {typeof action.data
                                            ?.investigation_outcome ===
                                            'string' &&
                                            hasWorkflowValue(
                                                action.data
                                                    .investigation_outcome,
                                            ) && (
                                                <p className="text-sm">
                                                    <span className="font-medium">
                                                        {t(
                                                            'Investigation outcome',
                                                        )}
                                                        :
                                                    </span>{' '}
                                                    {t(
                                                        action.data
                                                            .investigation_outcome,
                                                    )}
                                                </p>
                                            )}

                                        {hasWorkflowValue(action.reason) && (
                                            <div>
                                                <p className="mb-1 text-xs text-muted-foreground">
                                                    {t(
                                                        'Finding or handover notes',
                                                    )}
                                                </p>
                                                <p className="text-sm whitespace-pre-wrap">
                                                    {action.reason}
                                                </p>
                                            </div>
                                        )}

                                        {typeof action.data
                                            ?.not_resolved_reason ===
                                            'string' &&
                                            hasWorkflowValue(
                                                action.data.not_resolved_reason,
                                            ) && (
                                                <div>
                                                    <p className="mb-1 text-xs text-muted-foreground">
                                                        {t('Why not resolved')}
                                                    </p>
                                                    <p className="text-sm whitespace-pre-wrap">
                                                        {
                                                            action.data
                                                                .not_resolved_reason
                                                        }
                                                    </p>
                                                </div>
                                            )}

                                        {activities.length > 0 && (
                                            <div>
                                                <p className="mb-1 text-xs text-muted-foreground">
                                                    {t('Activity details')}
                                                </p>
                                                <div className="divide-y">
                                                    {activities.map(
                                                        (activity, i) => (
                                                            <ActivityCard
                                                                key={`${action.id}-activity-${i}`}
                                                                idPrefix={`workflow_activity_${action.id}_${i}`}
                                                                activity={
                                                                    activity
                                                                }
                                                                header={
                                                                    <p className="text-xs text-muted-foreground">
                                                                        <span className="font-medium">
                                                                            {t(
                                                                                'Activity recorded date',
                                                                            )}
                                                                            :
                                                                        </span>{' '}
                                                                        {
                                                                            activity.date
                                                                        }
                                                                    </p>
                                                                }
                                                            />
                                                        ),
                                                    )}
                                                </div>
                                            </div>
                                        )}

                                        {documents.length > 0 && (
                                            <div>
                                                <p className="mb-2 text-xs text-muted-foreground">
                                                    {t('Staff documents')}
                                                </p>
                                                <div className="grid gap-2 sm:grid-cols-2">
                                                    {documents.map((doc) => (
                                                        <a
                                                            key={doc.id}
                                                            href={
                                                                doc.download_url
                                                            }
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="flex min-w-0 items-center justify-between gap-3 rounded-md border p-2.5 hover:bg-muted/40"
                                                        >
                                                            <span className="min-w-0">
                                                                <span className="block truncate text-sm font-medium">
                                                                    {
                                                                        doc.original_name
                                                                    }
                                                                </span>
                                                                <span className="text-xs text-muted-foreground">
                                                                    {doc.document_type ===
                                                                    'signed_appendix_three'
                                                                        ? t(
                                                                              'Signed Appendix 3 acknowledgement',
                                                                          )
                                                                        : doc.mime_type}
                                                                </span>
                                                            </span>
                                                            <span className="inline-flex shrink-0 items-center gap-1 text-xs text-primary">
                                                                <Download className="size-4" />
                                                                {t('Download')}
                                                            </span>
                                                        </a>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </AccordionContent>
                                </AccordionItem>
                            );
                        })}
                    </Accordion>
                )}
            </Panel>
        </TabsContent>
    );
}
