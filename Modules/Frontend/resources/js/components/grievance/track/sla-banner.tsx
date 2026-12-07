import { Alert, AlertDescription } from '@/components/ui/alert';
import { DANGER } from '@modules/Frontend/constants/grievance';
import { useNow } from '@modules/Frontend/hooks/use-now';
import { formatDate } from '@modules/Frontend/lib/grievance/format';
import { useI18n } from '@modules/Frontend/pages/site-shared';
import type { TrackedGrievance } from '@modules/Frontend/types/grievance';

export function SlaBanner({ grievance }: { grievance: TrackedGrievance }) {
    const { t } = useI18n();
    const now = useNow();

    if (
        !grievance.sla_due_at ||
        grievance.status === 'resolved' ||
        grievance.status === 'closed'
    ) {
        return null;
    }

    if (now === null) {
        return null;
    }

    const daysLeft = Math.ceil(
        (new Date(grievance.sla_due_at).getTime() - now) / 86400000,
    );
    const overdue = daysLeft < 0;

    return (
        <Alert
            style={{
                borderColor: overdue ? DANGER : 'var(--border)',
                background: overdue ? 'rgba(179,38,30,0.06)' : 'var(--bg-page)',
            }}
        >
            <AlertDescription
                style={{ color: overdue ? DANGER : 'var(--text-secondary)' }}
            >
                {overdue
                    ? t.track.pastDue.replace(
                          ':date',
                          formatDate(grievance.sla_due_at),
                      )
                    : t.track.targetResponse
                          .replace(':date', formatDate(grievance.sla_due_at))
                          .replace(':days', String(daysLeft))}
            </AlertDescription>
        </Alert>
    );
}
