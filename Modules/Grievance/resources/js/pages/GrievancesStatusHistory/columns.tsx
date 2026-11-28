// resources/js/Pages/GrievanceStatusHistories/columns.tsx
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { DateCell } from '@/components/data-table/date-cell';
import { Badge } from '@/components/ui/badge';
import { statusLabel, statusVariant } from '@/types/grievance-status';
import type { ColumnDef } from '@tanstack/react-table';

export interface Grievance {
    id: number;
    reference_no: string;
    status_histories?: GrievanceStatusHistory[];
}
export interface User {
    id: number;
    name: string;
}
export interface GrievanceStatusHistory {
    id: number;
    grievance_id: number;
    from_status: string | null;
    to_status: string;
    actor_id: number | null;
    actor_role: string | null;
    reason: string | null;
    grievance?: Grievance | null;
    changedBy?: User | null;
    created_at: string;
}

const truncate = (text: string, length = 60) =>
    text.length > length ? `${text.slice(0, length)}…` : text;

export const columns: ColumnDef<GrievanceStatusHistory>[] = [
    {
        id: 'grievance',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Grievance" />
        ),
        cell: ({ row }) => {
            const reference = row.original.grievance?.reference_no;

            return reference ? (
                <Badge variant="outline" className="font-mono font-medium">
                    {reference}
                </Badge>
            ) : (
                <span className="text-muted-foreground">—</span>
            );
        },
        enableSorting: false,
    },
    {
        id: 'transition',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Transition" />
        ),
        cell: ({ row }) => (
            <div className="flex items-center gap-1.5 text-sm">
                {row.original.from_status ? (
                    <>
                        <Badge
                            variant={statusVariant(row.original.from_status)}
                        >
                            {statusLabel(row.original.from_status)}
                        </Badge>
                        <span className="text-muted-foreground">→</span>
                    </>
                ) : (
                    <span className="text-xs text-muted-foreground">
                        {'(initial)'}
                    </span>
                )}
                <Badge variant={statusVariant(row.original.to_status)}>
                    {statusLabel(row.original.to_status)}
                </Badge>
            </div>
        ),
        enableSorting: false,
    },
    {
        id: 'changed_by',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Changed By" />
        ),
        cell: ({ row }) => (
            <div className="flex flex-col">
                <span>{row.original.changedBy?.name ?? 'System'}</span>
                {row.original.actor_role && (
                    <span className="text-xs text-muted-foreground">
                        {row.original.actor_role}
                    </span>
                )}
            </div>
        ),
        enableSorting: false,
    },
    {
        accessorKey: 'reason',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Note" />
        ),
        cell: ({ row }) =>
            row.original.reason ? (
                <span className="text-sm">{truncate(row.original.reason)}</span>
            ) : (
                <span className="text-sm text-muted-foreground">—</span>
            ),
        enableSorting: false,
    },
    {
        accessorKey: 'created_at',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Recorded At" />
        ),
        cell: ({ row }) => <DateCell value={row.original.created_at} />,
    },
];
