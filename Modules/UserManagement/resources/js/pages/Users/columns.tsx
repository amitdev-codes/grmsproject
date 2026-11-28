import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { Badge } from '@/components/ui/badge';
import { UserAvatar } from '@/components/user-avatar';
import { useTranslation } from '@/hooks/use-translation';
import type { ColumnDef } from '@tanstack/react-table';

export interface Role {
    id: number;
    name: string;
}

export interface User {
    id: number;
    name: string;
    full_name: string;
    first_name: string;
    middle_name: string | null;
    last_name: string;
    username: string;
    email: string;
    phone: string | null;
    bio: string | null;
    status: boolean | number | string; // backend should cast to real boolean, but this stays defensive
    district_id: number | null;
    district?: { id: number; name: string } | null;
    division_id: number | null;
    section_id: number | null;
    project_id: number | null;
    office_id: number | null;
    office?: { id: number; name: string } | null;
    project?: { id: number; code: string; title: string } | null;
    roles: Role[];
    role_names: string;
    avatar_url: string | null;
    created_at: string;
}

const roleVariant = (role: string): 'default' | 'secondary' | 'outline' =>
    role === 'admin' ? 'default' : role === 'editor' ? 'secondary' : 'outline';

// Handles true/false, 1/0, and "1"/"0" (e.g. if the model isn't cast to boolean
// server-side, raw DB values often arrive as strings — and "0" is truthy in JS).
export const isActiveStatus = (status: unknown): boolean =>
    status === true || status === 1 || status === '1';

function UserStatusCell({ status }: { status: User['status'] }) {
    const { t } = useTranslation();
    const active = isActiveStatus(status);

    return (
        <Badge variant={active ? 'default' : 'secondary'}>
            {active ? t('menu.active') : t('menu.inactive')}
        </Badge>
    );
}

export const columns: ColumnDef<User>[] = [
    {
        id: 'avatar',
        header: '',
        cell: ({ row }) => (
            <UserAvatar
                name={row.original.username}
                avatarUrl={row.original.avatar_url}
            />
        ),
        enableSorting: false,
        enableHiding: false,
    },
    {
        accessorKey: 'username',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Username" />
        ),
    },
    {
        accessorKey: 'full_name',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Full name" />
        ),
    },
    {
        accessorKey: 'district',
        header: 'District',
        cell: ({ row }) => row.original.district?.name ?? '—',
        enableSorting: false,
    },
    {
        accessorKey: 'email',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Email" />
        ),
    },
    {
        id: 'role',
        header: 'Role',
        cell: ({ row }) => (
            <div className="flex flex-wrap gap-1">
                {row.original.roles.length ? (
                    row.original.roles.map((role) => (
                        <Badge
                            key={role.id}
                            variant={roleVariant(role.name)}
                            className="capitalize"
                        >
                            {role.name}
                        </Badge>
                    ))
                ) : (
                    <span className="text-muted-foreground">—</span>
                )}
            </div>
        ),
        enableSorting: false,
    },
    {
        accessorKey: 'office',
        header: 'Office',
        cell: ({ row }) => row.original.office?.name ?? '—',
        enableSorting: false,
    },
    {
        accessorKey: 'project',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Project" />
        ),
        cell: ({ row }) => row.original.project?.title ?? '—',
    },
    {
        accessorKey: 'status',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: ({ row }) => <UserStatusCell status={row.original.status} />,
    },
    {
        accessorKey: 'created_at',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Created" />
        ),
        cell: ({ row }) =>
            new Date(row.original.created_at).toLocaleDateString(),
    },
];
