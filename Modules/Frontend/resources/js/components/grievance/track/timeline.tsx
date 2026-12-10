import { FileText } from 'lucide-react';
import { STATUS_VISUALS } from '@modules/Frontend/constants/grievance';
import { useGrievanceMeta } from '@modules/Frontend/context/grievance-meta';
import { formatDateTime } from '@modules/Frontend/lib/grievance/format';
import { useI18n } from '@modules/Frontend/pages/site-shared';
import type {
    GrievanceStatus,
    TrackingTimelineEntry,
} from '@modules/Frontend/types/grievance';

export function Timeline({
    timeline,
    currentStatus,
}: {
    timeline: TrackingTimelineEntry[];
    currentStatus: GrievanceStatus;
}) {
    const { statusMeta } = useGrievanceMeta();
    const { t } = useI18n();
    const fallbackMeta = statusMeta.submitted ?? {
        ...STATUS_VISUALS.submitted,
    };
    const currentIndex = timeline.reduce(
        (last, entry, index) => (entry.status === currentStatus ? index : last),
        -1,
    );

    return (
        <div className="space-y-0">
            {timeline.map((entry, index) => {
                const status = entry.status ?? 'submitted';
                const meta = statusMeta[status] ?? fallbackMeta;
                const Icon = meta.icon ?? FileText;
                const label =
                    entry.kind === 'registered'
                        ? t.track.registered
                        : entry.kind === 'workflow'
                          ? entry.stage
                          : meta.label;
                const isCurrent = index === currentIndex;
                const isLast = index === timeline.length - 1;

                return (
                    <div key={entry.id} className="flex gap-3">
                        <div className="flex flex-col items-center">
                            <div
                                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                                style={{
                                    background: meta.color,
                                    border: `1.5px solid ${meta.color}`,
                                }}
                            >
                                <Icon
                                    className="h-3.5 w-3.5"
                                    style={{ color: '#fff' }}
                                />
                            </div>
                            {!isLast && (
                                <div
                                    className="w-px flex-1"
                                    style={{
                                        background: meta.color,
                                        minHeight: 28,
                                    }}
                                />
                            )}
                        </div>
                        <div className="pb-7">
                            <p
                                className="text-sm font-semibold"
                                style={{ color: 'var(--text-primary)' }}
                            >
                                {label}
                                {isCurrent && (
                                    <span
                                        className="ml-2 text-xs font-normal"
                                        style={{
                                            color: 'var(--text-secondary)',
                                        }}
                                    >
                                        {t.track.current}
                                    </span>
                                )}
                            </p>
                            {entry.actor_role && (
                                <p
                                    className="text-xs"
                                    style={{ color: 'var(--text-secondary)' }}
                                >
                                    {t.track.byRole.replace(
                                        ':role',
                                        entry.actor_role,
                                    )}
                                </p>
                            )}
                            <p
                                className="text-xs"
                                style={{ color: 'var(--text-secondary)' }}
                            >
                                {formatDateTime(entry.changed_at)}
                            </p>
                            {entry.note && (
                                <p
                                    className="mt-1 text-xs leading-relaxed"
                                    style={{ color: 'var(--text-secondary)' }}
                                >
                                    {entry.note}
                                </p>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
