import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import { route } from 'ziggy-js';
import type { Grievance } from './columns';

function statusBadgeClass(status: string) {
    const map: Record<string, string> = {
        submitted: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
        registered: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
        assigned_officer: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300',
        in_progress: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
        pending_approval: 'bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300',
        escalated: 'bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300',
        resolved: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
        closed: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200',
        rejected: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
    };

    return map[status] ?? 'bg-muted text-muted-foreground';
}

function Field({
    label,
    value,
    className,
}: {
    label: string;
    value: React.ReactNode;
    className?: string;
}) {
    return (
        <div className={cn('min-w-0', className)}>
            <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                {label}
            </p>
            <p className="mt-1 text-sm break-words text-foreground">
                {value ?? <span className="text-muted-foreground">—</span>}
            </p>
        </div>
    );
}

function Section({
    title,
    children,
}: {
    title: string;
    children: React.ReactNode;
}) {
    return (
        <section className="rounded-lg border bg-muted/20 p-4">
            <h3 className="mb-3 text-xs font-semibold tracking-wide text-foreground uppercase">
                {title}
            </h3>
            {children}
        </section>
    );
}

export function GrievanceViewContent({
    grievance,
    canManageDelay = false,
}: {
    grievance: Grievance;
    canManageDelay?: boolean;
}) {
    const { t } = useTranslation();
    const reference = grievance.reference_no ?? grievance.tracking_no;

    return (
        <div className="space-y-4">
            <DialogHeader className="space-y-2 border-b pb-4 pr-8">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <DialogTitle className="text-lg leading-tight">
                            {t('Grievance details')}
                        </DialogTitle>
                        <DialogDescription className="mt-1 font-mono text-xs">
                            {reference}
                        </DialogDescription>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Badge
                            className={cn(
                                'capitalize',
                                statusBadgeClass(grievance.status),
                            )}
                            variant="secondary"
                        >
                            {grievance.status.replaceAll('_', ' ')}
                        </Badge>
                        <Badge variant="outline" className="capitalize">
                            {grievance.priority}
                        </Badge>
                    </div>
                </div>
            </DialogHeader>

            <Section title={t('Summary')}>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Field
                        label={t('Complainant')}
                        value={
                            grievance.is_anonymous
                                ? t('Anonymous')
                                : grievance.complainant_name
                        }
                    />
                    <Field
                        label={t('Category')}
                        value={grievance.category?.name_en}
                    />
                    <Field label={t('District')} value={grievance.district?.name} />
                    <Field label={t('Division')} value={grievance.division?.name} />
                    <Field label={t('Section')} value={grievance.section?.name} />
                    <Field
                        label={t('Assigned Officer')}
                        value={grievance.assigned_officer?.name}
                    />
                    <Field
                        label={t('Submitted Via')}
                        value={grievance.channel?.name}
                    />
                    <Field
                        label={t('SLA Due')}
                        value={
                            grievance.sla_due_at
                                ? new Date(grievance.sla_due_at).toLocaleDateString()
                                : null
                        }
                    />
                    <Field
                        label={t('Complainant satisfaction')}
                        value={
                            grievance.complainant_satisfaction
                                ? t(
                                      grievance.complainant_satisfaction ===
                                          'satisfied'
                                          ? 'Satisfied'
                                          : 'Not Satisfied',
                                  )
                                : t('No response yet')
                        }
                    />
                    {grievance.complainant_satisfaction_at && (
                        <Field
                            label={t('Response recorded')}
                            value={new Date(
                                grievance.complainant_satisfaction_at,
                            ).toLocaleString()}
                        />
                    )}
                </div>
            </Section>

            {!grievance.is_anonymous &&
                (grievance.complainant_email || grievance.complainant_phone) && (
                    <Section title={t('Contact')}>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <Field
                                label={t('Email')}
                                value={grievance.complainant_email}
                            />
                            <Field
                                label={t('Phone')}
                                value={grievance.complainant_phone}
                            />
                        </div>
                    </Section>
                )}

            <Section title={t('Description')}>
                <p className="text-sm leading-relaxed whitespace-pre-wrap text-foreground">
                    {grievance.description || '—'}
                </p>
                {(['assigned_officer', 'in_progress', 'escalated'].includes(
                    grievance.status,
                ) ||
                    (canManageDelay && grievance.reference_no)) && (
                    <div className="mt-4 flex flex-wrap gap-2">
                        {['assigned_officer', 'in_progress', 'escalated'].includes(
                            grievance.status,
                        ) && (
                            <Button asChild variant="outline" size="sm">
                                <a href={route('grievances.edit', grievance.id)}>
                                    {t('Open investigation workflow')}
                                </a>
                            </Button>
                        )}
                        {canManageDelay && grievance.reference_no && (
                            <Button asChild variant="outline" size="sm">
                                <a
                                    href={route(
                                        'grievances.delay-notices.create',
                                        grievance.id,
                                    )}
                                >
                                    {t('Appendix 5 — Delay Form')}
                                </a>
                            </Button>
                        )}
                    </div>
                )}
            </Section>

            <Section title={t('Documents')}>
                <div className="space-y-2 text-sm">
                    {(grievance.attachments ?? []).length === 0 ? (
                        <p className="text-muted-foreground">
                            {t('No documents attached.')}
                        </p>
                    ) : (
                        (grievance.attachments ?? []).map((attachment) => (
                            <a
                                key={attachment.id}
                                href={attachment.url}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center rounded-md border bg-background px-3 py-2 text-primary underline-offset-4 hover:underline"
                            >
                                <span className="truncate">{attachment.file_name}</span>
                            </a>
                        ))
                    )}
                </div>
            </Section>

            <Section title={t('Status Timeline')}>
                <div className="space-y-3">
                    {(grievance.status_histories ?? []).length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            {t('No status history available.')}
                        </p>
                    ) : (
                        (grievance.status_histories ?? []).map((history) => (
                            <div
                                key={history.id}
                                className="rounded-md border-l-2 border-primary/40 bg-background px-3 py-2 text-sm"
                            >
                                <p className="font-medium capitalize text-foreground">
                                    {history.to_status.replaceAll('_', ' ')}
                                </p>
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                    {history.actor_role ?? 'System'} ·{' '}
                                    {new Date(history.created_at).toLocaleString()}
                                </p>
                                {history.reason && (
                                    <p className="mt-2 whitespace-pre-wrap text-muted-foreground">
                                        {history.reason}
                                    </p>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </Section>
        </div>
    );
}
