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
import type { LucideIcon } from 'lucide-react';
import {
    Activity,
    ArrowRight,
    ArrowRightLeft,
    CalendarClock,
    Download,
    FileText,
    History,
    MessageSquareText,
    StickyNote,
    UserRound,
} from 'lucide-react';
import { useWorkflowForm } from '../../../context/workflow-form-context';
import {
    hasWorkflowValue,
    isInvestigationActivity,
} from '../../../utils/workflow';
import { ActivityCard } from '../../shared/activity-card';
import { SectionHeading } from './section-heading';

export function HistoryTab() {
    const { t } = useTranslation();
    const { workflowActions } = useWorkflowForm();
    const hasDocs = workflowActions.some((a) => (a.documents ?? []).length > 0);

    return (
        <TabsContent value="history" className="mt-3">
            <Panel
                title={
                    <SectionHeading icon={History}>
                        {t('Workflow history and staff documents')}
                    </SectionHeading>
                }
                compact
                className="grievance-review-surface-amber"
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
                            const registrationDetails = [
                                ['case_received_at', t('Date received')],
                                ['lodged_via', t('Grievance lodged')],
                                ['grievance_type', t('Type of grievance')],
                                [
                                    'nature_of_grievance',
                                    t('Nature of grievance'),
                                ],
                                ['nature_other', t('Other nature')],
                                ['relevant_manager', t('Relevant manager')],
                                [
                                    'acknowledgement_date',
                                    t('Acknowledgement date'),
                                ],
                                [
                                    'proposed_timeframe',
                                    t('Proposed resolution timeframe'),
                                ],
                                [
                                    'proposed_resolution_due_date',
                                    t('Proposed due date'),
                                ],
                                [
                                    'sufficient_information',
                                    t('Sufficient information provided?'),
                                ],
                                [
                                    'additional_information_required',
                                    t('Additional information required'),
                                ],
                                [
                                    'additional_information_requested_at',
                                    t('Date complainant notified'),
                                ],
                            ]
                                .map(([key, label]) => ({
                                    key,
                                    label,
                                    value: action.data?.[key],
                                }))
                                .filter(
                                    (item) =>
                                        item.value !== null &&
                                        item.value !== undefined &&
                                        item.value !== '',
                                );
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
                                    className="overflow-hidden rounded-lg border bg-background/80 last:border-b"
                                >
                                    <AccordionTrigger className="gap-3 px-3 py-3 text-left hover:bg-muted/20 hover:no-underline sm:px-4">
                                        <span className="flex min-w-0 flex-1 items-start gap-3">
                                            <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                                                <History className="size-4" />
                                            </span>
                                            <span className="min-w-0 flex-1">
                                                <span className="flex flex-wrap items-center gap-2">
                                                    <span className="truncate font-semibold">
                                                        {action.from_step ||
                                                            action.to_step ||
                                                            t(
                                                                'Workflow action',
                                                            )}
                                                    </span>
                                                    <Badge
                                                        variant="outline"
                                                        className="capitalize"
                                                    >
                                                        {t(action.decision)}
                                                    </Badge>
                                                    {documents.length > 0 && (
                                                        <Badge variant="secondary">
                                                            <FileText className="mr-1 size-3" />
                                                            {documents.length}{' '}
                                                            {t(
                                                                documents.length ===
                                                                    1
                                                                    ? 'document'
                                                                    : 'documents',
                                                            )}
                                                        </Badge>
                                                    )}
                                                </span>
                                                <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                                                    <span className="inline-flex items-center gap-1">
                                                        <UserRound className="size-3.5" />
                                                        {action.actor ??
                                                            t('Staff')}
                                                    </span>
                                                    <span className="inline-flex items-center gap-1">
                                                        <CalendarClock className="size-3.5" />
                                                        {t('Recorded')}{' '}
                                                        {new Date(
                                                            action.created_at,
                                                        ).toLocaleString()}
                                                    </span>
                                                </span>
                                            </span>
                                        </span>
                                    </AccordionTrigger>

                                    <AccordionContent className="space-y-3 border-t bg-muted/[0.08] px-3 py-3 sm:px-4">
                                        {action.from_step &&
                                            action.to_step &&
                                            action.to_step !==
                                                action.from_step && (
                                                <HistorySection
                                                    icon={ArrowRightLeft}
                                                    title={t('Handover')}
                                                >
                                                    <div className="grid items-center gap-2 sm:grid-cols-[1fr_auto_1fr]">
                                                        <div className="rounded-md border bg-background p-2.5">
                                                            <p className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
                                                                {t('From')}
                                                            </p>
                                                            <p className="mt-0.5 text-sm font-medium">
                                                                {
                                                                    action.from_step
                                                                }
                                                            </p>
                                                        </div>
                                                        <ArrowRight className="mx-auto size-4 text-primary" />
                                                        <div className="rounded-md border border-primary/20 bg-primary/[0.04] p-2.5">
                                                            <p className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
                                                                {t('To')}
                                                            </p>
                                                            <p className="mt-0.5 text-sm font-medium">
                                                                {action.to_step}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </HistorySection>
                                            )}

                                        {action.handover && (
                                            <HistorySection
                                                icon={UserRound}
                                                title={t('Assignment details')}
                                            >
                                                <dl className="grid gap-3 sm:grid-cols-2">
                                                    <HistoryValue
                                                        label={t('Sent to')}
                                                        value={
                                                            action.handover.user
                                                        }
                                                    />
                                                    <HistoryValue
                                                        label={t('Role')}
                                                        value={
                                                            action.handover.role
                                                        }
                                                    />
                                                    {action.handover
                                                        .project && (
                                                        <HistoryValue
                                                            label={t('Project')}
                                                            value={
                                                                action.handover
                                                                    .project
                                                            }
                                                            className="sm:col-span-2"
                                                        />
                                                    )}
                                                </dl>
                                            </HistorySection>
                                        )}

                                        {action.from_step_number === 1 &&
                                            registrationDetails.length > 0 && (
                                                <HistorySection
                                                    icon={MessageSquareText}
                                                    title={t(
                                                        'Communication Officer intake',
                                                    )}
                                                >
                                                    <dl className="grid gap-x-4 gap-y-2 sm:grid-cols-2">
                                                        {registrationDetails.map(
                                                            ({
                                                                key,
                                                                label,
                                                                value,
                                                            }) => (
                                                                <HistoryValue
                                                                    key={key}
                                                                    label={
                                                                        label
                                                                    }
                                                                    value={formatRegistrationValue(
                                                                        key,
                                                                        value,
                                                                        t,
                                                                    )}
                                                                />
                                                            ),
                                                        )}
                                                    </dl>
                                                </HistorySection>
                                            )}

                                        {typeof action.data
                                            ?.investigation_outcome ===
                                            'string' &&
                                            hasWorkflowValue(
                                                action.data
                                                    .investigation_outcome,
                                            ) && (
                                                <HistorySection
                                                    icon={Activity}
                                                    title={t(
                                                        'Investigation outcome',
                                                    )}
                                                >
                                                    <p className="text-sm font-medium">
                                                        {t(
                                                            action.data
                                                                .investigation_outcome,
                                                        )}
                                                    </p>
                                                </HistorySection>
                                            )}

                                        {hasWorkflowValue(action.reason) && (
                                            <HistorySection
                                                icon={StickyNote}
                                                title={t('Remarks')}
                                            >
                                                <p className="text-sm leading-relaxed whitespace-pre-wrap">
                                                    {action.reason}
                                                </p>
                                            </HistorySection>
                                        )}

                                        {typeof action.data
                                            ?.not_resolved_reason ===
                                            'string' &&
                                            hasWorkflowValue(
                                                action.data.not_resolved_reason,
                                            ) && (
                                                <HistorySection
                                                    icon={MessageSquareText}
                                                    title={t(
                                                        'Why not resolved',
                                                    )}
                                                >
                                                    <p className="text-sm whitespace-pre-wrap">
                                                        {
                                                            action.data
                                                                .not_resolved_reason
                                                        }
                                                    </p>
                                                </HistorySection>
                                            )}

                                        {activities.length > 0 && (
                                            <HistorySection
                                                icon={Activity}
                                                title={t('Activity details')}
                                            >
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
                                            </HistorySection>
                                        )}

                                        {documents.length > 0 && (
                                            <HistorySection
                                                icon={FileText}
                                                title={t('Staff documents')}
                                            >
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
                                            </HistorySection>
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

function HistorySection({
    icon: Icon,
    title,
    className = '',
    children,
}: {
    icon: LucideIcon;
    title: string;
    className?: string;
    children: React.ReactNode;
}) {
    return (
        <section
            className={`rounded-lg border bg-background/70 p-3 ${className}`}
        >
            <h3 className="mb-2.5 flex items-center gap-2 text-xs font-semibold tracking-wide text-foreground uppercase">
                <span className="flex size-6 items-center justify-center rounded bg-primary/10 text-primary">
                    <Icon className="size-3.5" />
                </span>
                {title}
            </h3>
            {children}
        </section>
    );
}

function HistoryValue({
    label,
    value,
    className = '',
}: {
    label: string;
    value: React.ReactNode;
    className?: string;
}) {
    return (
        <div className={`min-w-0 ${className}`}>
            <dt className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
                {label}
            </dt>
            <dd className="mt-0.5 text-sm font-medium wrap-break-word">
                {value}
            </dd>
        </div>
    );
}

function formatRegistrationValue(
    key: string,
    value: unknown,
    t: (value: string) => string,
): string {
    if (key === 'sufficient_information') {
        return value === true || value === 1 || value === '1'
            ? t('Yes')
            : t('No');
    }

    return typeof value === 'string'
        ? t(value.replaceAll('_', ' '))
        : String(value);
}
