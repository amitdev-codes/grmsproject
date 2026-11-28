import { Badge } from '@/components/ui/badge';
import { DANGER } from '@modules/Frontend/constants/grievance';
import type { Priority } from '@modules/Frontend/types/grievance';

const LABELS: Record<Priority, string> = {
    high: 'High priority',
    medium: 'Medium priority',
    normal: 'Normal priority',
    low: 'Low priority',
    sensitive: 'Sensitive',
};

export function PriorityBadge({ priority }: { priority: Priority }) {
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
            {LABELS[priority]}
        </Badge>
    );
}
