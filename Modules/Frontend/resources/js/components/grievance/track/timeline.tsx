import { FileText } from 'lucide-react';
import React from 'react';
import { STATUS_VISUALS } from '@modules/Frontend/constants/grievance';
import { useGrievanceMeta } from '@modules/Frontend/context/grievance-meta';
import { formatDateTime } from '@modules/Frontend/lib/grievance/format';
import { useI18n } from '@modules/Frontend/pages/site-shared';
import type {
    GrievanceStatus,
    StatusHistoryEntry,
} from '@modules/Frontend/types/grievance';

export function Timeline({
    history,
    currentStatus,
}: {
    history: StatusHistoryEntry[];
    currentStatus: GrievanceStatus;
}) {
    const { statusMeta, statusOrder } = useGrievanceMeta();
    const { t } = useI18n();
    const byStatus = new Map(history.map((h) => [h.to_status, h]));
    const currentIndex = statusOrder.indexOf(currentStatus);
    const offTrack =
        currentStatus === 'escalated' ||
        currentStatus === 'rejected' ||
        currentStatus === 'reopened';
    const currentMeta = statusMeta[currentStatus] ?? {
        ...STATUS_VISUALS.submitted,
        label: currentStatus.replaceAll('_', ' '),
        icon: FileText,
    };

    return (
        <div className="space-y-0">
            {statusOrder.map((status, i) => {
                const entry = byStatus.get(status);
                const done =
                    currentIndex >= 0 ? i <= currentIndex : Boolean(entry);
                const isCurrent = status === currentStatus;
                const meta = statusMeta[status] ?? {
                    ...STATUS_VISUALS.submitted,
                    label: status.replaceAll('_', ' '),
                    icon: FileText,
                };
                const Icon = meta.icon;
                const isLast = i === statusOrder.length - 1;

                return (
                    <div key={status} className="flex gap-3">
                        <div className="flex flex-col items-center">
                            <div
                                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                                style={{
                                    background: done
                                        ? meta.color
                                        : 'transparent',
                                    border: `1.5px solid ${done ? meta.color : 'var(--border)'}`,
                                }}
                            >
                                <Icon
                                    className="h-3.5 w-3.5"
                                    style={{
                                        color: done
                                            ? '#fff'
                                            : 'var(--text-secondary)',
                                    }}
                                />
                            </div>
                            {!isLast && (
                                <div
                                    className="w-px flex-1"
                                    style={{
                                        background:
                                            i < currentIndex
                                                ? meta.color
                                                : 'var(--border)',
                                        minHeight: 28,
                                    }}
                                />
                            )}
                        </div>
                        <div className="pb-7">
                            <p
                                className="text-sm font-semibold"
                                style={{
                                    color: done
                                        ? 'var(--text-primary)'
                                        : 'var(--text-secondary)',
                                }}
                            >
                                {meta.label}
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
                            {entry?.changed_at && (
                                <p
                                    className="text-xs"
                                    style={{ color: 'var(--text-secondary)' }}
                                >
                                    {formatDateTime(entry.changed_at)}
                                </p>
                            )}
                            {entry?.note && (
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

            {offTrack && (
                <div className="flex gap-3">
                    <div
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                        style={{
                            background: currentMeta.color,
                            border: '1.5px solid transparent',
                        }}
                    >
                        {React.createElement(currentMeta.icon, {
                            className: 'h-3.5 w-3.5',
                            style: { color: '#fff' },
                        })}
                    </div>
                    <div>
                        <p className="text-sm font-semibold">
                            {currentMeta.label}
                        </p>
                        <p
                            className="text-xs"
                            style={{ color: 'var(--text-secondary)' }}
                        >
                            {currentMeta.description}
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
