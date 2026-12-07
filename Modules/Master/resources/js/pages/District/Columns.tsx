import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { DateCell } from '@/components/data-table/date-cell';
import type { ColumnDef } from '@tanstack/react-table';

export interface District {
    id: number;
    code: string;
    name: string;
    name_st: string | null;
    division_id: number | null;
    division?: { id: number; name: string } | null;
    created_at: string;
}

export const Columns: ColumnDef<District>[] = [
    {
        accessorKey: 'code',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Code" />
        ),
    },
    {
        accessorKey: 'name',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Name" />
        ),
    },
    {
        accessorKey: 'name_st',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Name ST" />
        ),
        cell: ({ row }) => row.original.name_st ?? '—',
    },
    {
        accessorKey: 'division',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Region / Division" />
        ),
        cell: ({ row }) => row.original.division?.name ?? '—',
    },
    {
        accessorKey: 'created_at',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Created" />
        ),
        cell: ({ row }) => <DateCell value={row.original.created_at} />,
    },
];
