import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { AlertTriangle, CheckCircle2, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useI18n } from '@modules/Frontend/pages/site-shared';
import { submitSatisfaction } from '@modules/Frontend/lib/grievance/api';
import {
    formatDate,
    formatDateTime,
} from '@modules/Frontend/lib/grievance/format';
import type { TrackedGrievance } from '@modules/Frontend/types/grievance';

export function RatingWidget({
    grievance,
    onRecorded,
}: {
    grievance: TrackedGrievance;
    onRecorded: (
        response: 'satisfied' | 'not_satisfied',
        recordedAt: string,
    ) => void;
}) {
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { t } = useI18n();

    async function handleResponse(satisfied: boolean) {
        setSubmitting(true);
        setError(null);

        try {
            const result = await submitSatisfaction(
                grievance.tracking_number,
                satisfied,
                grievance.tracking_contact ?? '',
            );
            onRecorded(result.satisfaction, result.recorded_at);
        } catch (reason) {
            setError(
                reason instanceof Error
                    ? reason.message
                    : t.track.responseFailed,
            );
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div
            className="col-span-full rounded-md border p-5"
            style={{
                borderColor: 'var(--resolved)',
                background: 'var(--resolved-bg)',
            }}
        >
            <p className="mb-1 flex items-center gap-2 text-sm font-semibold">
                <CheckCircle2
                    className="h-4 w-4"
                    style={{ color: 'var(--resolved)' }}
                />
                {t.track.resolutionRecorded}
            </p>
            {grievance.resolution?.summary && (
                <p
                    className="mb-3 text-sm leading-relaxed"
                    style={{ color: 'var(--text-secondary)' }}
                >
                    {grievance.resolution.summary}
                </p>
            )}
            {grievance.resolution?.resolved_at && (
                <p
                    className="mb-4 text-xs"
                    style={{ color: 'var(--text-secondary)' }}
                >
                    {t.track.resolved.replace(
                        ':date',
                        formatDate(grievance.resolution.resolved_at),
                    )}
                </p>
            )}
            <Separator
                className="mb-4"
                style={{ background: 'var(--border)' }}
            />

            {grievance.complainant_satisfaction ? (
                <div
                    className="rounded-md border p-3"
                    style={
                        grievance.complainant_satisfaction === 'satisfied'
                            ? {
                                  borderColor: 'var(--resolved)',
                                  background: 'var(--resolved-bg)',
                              }
                            : {
                                  borderColor: '#d97706',
                                  background: 'rgba(245, 158, 11, 0.1)',
                              }
                    }
                >
                    <p className="flex items-center gap-2 text-sm">
                        {grievance.complainant_satisfaction === 'satisfied' ? (
                            <CheckCircle2
                                className="h-4 w-4"
                                style={{ color: 'var(--resolved)' }}
                            />
                        ) : (
                            <AlertTriangle
                                className="h-4 w-4"
                                style={{ color: '#b45309' }}
                            />
                        )}
                        <span>
                            {t.track.yourResponse}{' '}
                            <strong>
                                {grievance.complainant_satisfaction ===
                                'satisfied'
                                    ? t.track.satisfied
                                    : t.track.notSatisfied}
                            </strong>
                        </span>
                    </p>
                    <p
                        className="mt-1 text-xs"
                        style={{
                            color:
                                grievance.complainant_satisfaction ===
                                'satisfied'
                                    ? 'var(--text-secondary)'
                                    : '#92400e',
                        }}
                    >
                        {t.track.acknowledgementRecorded}
                        {grievance.complainant_satisfaction_at
                            ? ` on ${formatDateTime(grievance.complainant_satisfaction_at)}`
                            : ''}
                        .
                    </p>
                </div>
            ) : (
                <>
                    <p className="mb-2 text-sm font-medium">
                        {t.track.satisfactionQuestion}
                    </p>
                    <div className="flex gap-2">
                        <Button
                            type="button"
                            onClick={() => handleResponse(true)}
                            disabled={submitting}
                        >
                            {submitting && (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            )}
                            {t.track.satisfied}
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => handleResponse(false)}
                            disabled={submitting}
                        >
                            {t.track.notSatisfied}
                        </Button>
                    </div>
                    {error && (
                        <p
                            className="mt-2 text-sm text-destructive"
                            role="alert"
                        >
                            {error}
                        </p>
                    )}
                </>
            )}
        </div>
    );
}
