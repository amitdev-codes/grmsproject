import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useTicketCycle } from '../../hooks/landing-page/use-ticket-cycle';
import { TICKET_ICONS } from '../../lookup/landing-page/icons';
import { useI18n } from '../../pages/site-shared';

export function TicketMockup() {
    const stage = useTicketCycle();
    const { t } = useI18n();
    const resolved = stage === t.ticket.stages.length - 1;

    return (
        <div
            className="relative min-w-0 rounded-md border p-6 shadow-sm 3xl:p-10"
            style={{
                borderColor: 'var(--border)',
                background: 'var(--bg-raised)',
            }}
        >
            <div className="mb-4 flex items-center justify-between 3xl:mb-6">
                <span
                    className="max-w-[65%] truncate font-mono text-xs"
                    style={{ color: 'var(--text-secondary)' }}
                >
                    CASE #GRM-2026-01147
                </span>
                <Badge
                    variant="outline"
                    className="font-mono text-xs"
                    style={{
                        borderColor: 'var(--border)',
                        color: 'var(--text-secondary)',
                    }}
                >
                    {t.ticket.dept}
                </Badge>
            </div>
            <h4 className="mb-1 font-display text-lg font-semibold 3xl:text-2xl">
                {t.ticket.title}
            </h4>
            <p
                className="mb-5 text-sm 3xl:mb-7"
                style={{ color: 'var(--text-secondary)' }}
            >
                {t.ticket.meta}
            </p>
            <div className="mb-5 space-y-4 3xl:mb-7">
                {t.ticket.stages.map((label, i) => {
                    const Icon = TICKET_ICONS[i];
                    const active = i <= stage;
                    const isCurrent = i === stage;
                    const isLast = i === t.ticket.stages.length - 1;

                    return (
                        <div key={label} className="flex items-center gap-3 3xl:gap-4">
                            <div
                                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors duration-500 3xl:h-10 3xl:w-10"
                                style={{
                                    background: active
                                        ? isLast
                                            ? 'var(--resolved)'
                                            : 'var(--accent)'
                                        : 'transparent',
                                    border: `1.5px solid ${active ? 'transparent' : 'var(--border)'}`,
                                }}
                            >
                                <Icon
                                    className="h-3.5 w-3.5 3xl:h-5 3xl:w-5"
                                    style={{
                                        color: active
                                            ? '#FFFFFF'
                                            : 'var(--text-secondary)',
                                    }}
                                />
                            </div>
                            <span
                                className="text-sm transition-colors duration-500"
                                style={{
                                    color: active
                                        ? 'var(--text-primary)'
                                        : 'var(--text-secondary)',
                                    fontWeight: isCurrent ? 600 : 400,
                                }}
                            >
                                {label}
                            </span>
                            {i < t.ticket.stages.length - 1 && (
                                <div
                                    className="h-px flex-1"
                                    style={{
                                        background:
                                            active && i < stage
                                                ? 'var(--accent)'
                                                : 'var(--border)',
                                    }}
                                />
                            )}
                        </div>
                    );
                })}
            </div>
            <Separator style={{ background: 'var(--border)' }} />
            <div className="flex items-center justify-between pt-4 3xl:pt-6">
                <span
                    className="text-xs"
                    style={{ color: 'var(--text-secondary)' }}
                >
                    {t.ticket.sla}
                </span>
                <span
                    className="font-mono text-xs"
                    style={{ color: 'var(--text-secondary)' }}
                >
                    {t.ticket.day}
                </span>
            </div>
            <div
                className="absolute -top-4 -right-4 flex h-20 w-20 items-center justify-center rounded-full text-center font-display text-xs font-semibold tracking-wide uppercase transition-all duration-500 3xl:-top-6 3xl:-right-6 3xl:h-28 3xl:w-28"
                style={{
                    border: '2px solid var(--resolved)',
                    color: 'var(--resolved)',
                    transform: resolved
                        ? 'rotate(-12deg) scale(1)'
                        : 'rotate(-12deg) scale(0)',
                    opacity: resolved ? 1 : 0,
                    background: 'var(--resolved-bg)',
                }}
            >
                {t.ticket.resolvedStamp}
            </div>
        </div>
    );
}
