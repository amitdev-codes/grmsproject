// resources/js/Pages/GrievanceStatusHistories/GrievanceStatusHistoryViewContent.tsx
import { Badge } from '@/components/ui/badge';
import { statusLabel, statusVariant } from '@/types/grievance-status';
import type { GrievanceStatusHistory } from './columns';

interface GrievanceStatusHistoryViewContentProps {
    history: GrievanceStatusHistory;
}

export function GrievanceStatusHistoryViewContent({
    history: h,
}: GrievanceStatusHistoryViewContentProps) {
    const transitions = h.grievance?.status_histories ?? [h];

    return (
        <div className="space-y-5">
            <div className="rounded-md border bg-muted/30 p-3">
                <p className="text-xs font-medium text-muted-foreground">
                    Current stage
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm">
                        {h.grievance?.reference_no ?? `#${h.grievance_id}`}
                    </span>
                    <Badge variant={statusVariant(h.to_status)}>
                        {statusLabel(h.to_status)}
                    </Badge>
                </div>
            </div>

            <section className="space-y-3">
                <h3 className="text-sm font-semibold">Status progress</h3>
                <ol className="space-y-3 border-l pl-4">
                    {transitions.map((transition) => {
                        const isLatest = transition.id === h.id;

                        return (
                            <li
                                key={transition.id}
                                className={`relative space-y-2 rounded-md p-3 ${
                                    isLatest
                                        ? 'bg-primary/5 ring-1 ring-primary/20'
                                        : 'bg-muted/20'
                                }`}
                            >
                                <span
                                    className={`absolute top-4 -left-[1.35rem] h-2 w-2 rounded-full ${
                                        isLatest
                                            ? 'bg-primary'
                                            : 'bg-muted-foreground/50'
                                    }`}
                                />
                                <div className="flex flex-wrap items-center gap-1.5">
                                    {transition.from_status ? (
                                        <>
                                            <Badge
                                                variant={statusVariant(
                                                    transition.from_status,
                                                )}
                                            >
                                                {statusLabel(
                                                    transition.from_status,
                                                )}
                                            </Badge>
                                            <span className="text-muted-foreground">
                                                →
                                            </span>
                                        </>
                                    ) : (
                                        <span className="text-xs text-muted-foreground">
                                            Initial stage
                                        </span>
                                    )}
                                    <Badge
                                        variant={statusVariant(
                                            transition.to_status,
                                        )}
                                    >
                                        {statusLabel(transition.to_status)}
                                    </Badge>
                                    {isLatest && (
                                        <Badge variant="outline">Latest</Badge>
                                    )}
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    {transition.changedBy?.name ?? 'System'}
                                    {transition.actor_role
                                        ? ` · ${transition.actor_role}`
                                        : ''}
                                    {' · '}
                                    {new Date(
                                        transition.created_at,
                                    ).toLocaleString()}
                                </p>
                                {transition.reason && (
                                    <p className="text-sm whitespace-pre-wrap">
                                        {transition.reason}
                                    </p>
                                )}
                            </li>
                        );
                    })}
                </ol>
            </section>
        </div>
    );
}
