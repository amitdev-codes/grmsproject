import { Badge } from '@/components/ui/badge';
import { DANGER } from '@modules/Frontend/constants/grievance';
import type { Priority } from '@modules/Frontend/types/grievance';
import { useI18n } from '@modules/Frontend/pages/site-shared';

export function PriorityBadge({ priority }: { priority: Priority }) {
    const { t } = useI18n();
    const color =
        priority === 'high' || priority === 'sensitive'
            ? DANGER
            : 'var(--text-secondary)';

    return (
        <Badge
            variant="outline"
            className="font-mono text-xs"
            style={{ borderColor: color, color }}
        >
            {t.track.priority[priority]}
        </Badge>
    );
}
