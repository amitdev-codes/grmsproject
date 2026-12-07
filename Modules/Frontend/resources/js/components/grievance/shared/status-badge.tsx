import { Badge } from '@/components/ui/badge';
import { FileText } from 'lucide-react';
import { STATUS_VISUALS } from '@modules/Frontend/constants/grievance';
import { useGrievanceMeta } from '@modules/Frontend/context/grievance-meta';
import type { GrievanceStatus } from '@modules/Frontend/types/grievance';

export function StatusBadge({ status }: { status: GrievanceStatus }) {
    const { statusMeta } = useGrievanceMeta();
    const meta = statusMeta[status] ?? {
        ...STATUS_VISUALS.submitted,
        label: status.replaceAll('_', ' '),
        icon: FileText,
    };
    const Icon = meta.icon;

    return (
        <Badge
            variant="outline"
            className="gap-1.5 font-mono text-xs"
            style={{
                borderColor: meta.color,
                color: meta.color,
                background: meta.bg,
            }}
        >
            <Icon className="h-3 w-3" />
            {meta.label}
        </Badge>
    );
}
