import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { Badge } from '@/components/ui/badge';
import type { ColumnDef } from '@tanstack/react-table';

export interface ContactMessage {
    id: number;
    is_anonymous: boolean;
    name: string | null;
    email: string | null;
    mobile: string | null;
    subject: string | null;
    message: string;
    status: 'new' | 'read' | 'responded';
    created_at: string;
}

export const columns: ColumnDef<ContactMessage>[] = [
    {
        accessorKey: 'subject',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Subject" />
        ),
        cell: ({ row }) => row.original.subject || 'No subject',
    },
    {
        accessorKey: 'name',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Sender" />
        ),
        cell: ({ row }) =>
            row.original.is_anonymous
                ? 'Anonymous'
                : row.original.name || row.original.email || '—',
    },
    {
        accessorKey: 'email',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Email" />
        ),
        cell: ({ row }) => row.original.email || '—',
    },
    {
        accessorKey: 'status',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: ({ row }) => (
            <Badge
                variant={
                    row.original.status === 'new'
                        ? 'default'
                        : row.original.status === 'responded'
                          ? 'secondary'
                          : 'outline'
                }
                className="capitalize"
            >
                {row.original.status}
            </Badge>
        ),
    },
    {
        accessorKey: 'created_at',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Received" />
        ),
        cell: ({ row }) => new Date(row.original.created_at).toLocaleString(),
    },
];
