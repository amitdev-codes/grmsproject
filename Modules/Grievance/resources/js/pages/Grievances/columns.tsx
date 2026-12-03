import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { DateCell } from '@/components/data-table/date-cell';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import { GRIEVANCE_STATUS_OPTIONS } from '@/types/grievance-status';
import type { ColumnDef } from '@tanstack/react-table';

export interface Category {
    id: number;
    code: string;
    name_en: string;
}

export interface Channel {
    id: number;
    code: string;
    name: string;
}

export interface District {
    id: number;
    code?: string;
    name: string;
    division_id?: number | null;
}

export interface Division {
    id: number;
    code?: string;
    name: string;
}

export interface Section {
    id: number;
    code?: string;
    name: string;
    division_id?: number;
}

export interface Attachment {
    id: number;
    name: string;
    file_name: string;
    mime_type: string;
    size: number;
    url: string;
    thumb_url: string;
}

export interface StatusHistory {
    id: number;
    from_status: string | null;
    to_status: string;
    to_status_label?: string;
    actor_role: string | null;
    reason: string | null;
    created_at: string;
}

export interface GrievanceCaseManagement {
    [key: string]: string | number | boolean | string[] | null;
}

export interface Grievance {
    id: number;
    reference_no: string | null;
    tracking_no: string;
    source_grievance?: {
        id: number;
        reference_no: string | null;
        tracking_no: string;
        description: string;
    } | null;
    complainant_acknowledged?: boolean;
    complainant_satisfaction?: 'satisfied' | 'not_satisfied' | null;
    complainant_satisfaction_at?: string | null;
    complainant_signature_name?: string | null;
    complainant_signature_date?: string | null;
    description: string;
    remarks?: string | null;
    status: string;
    // Not yet present on GrievanceResource — add it server-side to populate this column.
    priority?: 'low' | 'normal' | 'medium' | 'high' | 'sensitive';
    is_anonymous: boolean | number | string;
    complainant_name: string | null;
    complainant_phone: string | null;
    complainant_email: string | null;
    complainant_title?: string | null;
    complainant_first_name?: string | null;
    complainant_surname?: string | null;
    complainant_address?: string | null;
    complainant_postcode?: string | null;
    complainant_mobile_phone?: string | null;
    preferred_contact_method?: string | null;
    informal_resolution_attempted?: boolean | null;
    informal_resolution_details?: string | null;
    is_previously_lodged?: boolean | null;
    previous_grievance_details?: string | null;
    lodged_with_other_agency?: boolean | null;
    other_agency_name?: string | null;
    incident_date?: string | null;
    people_involved?: string | null;
    requested_resolution?: string | null;
    location_description?: string | null;
    latitude?: number | string | null;
    longitude?: number | string | null;
    category?: Category | null;
    channel?: Channel | null;
    district?: District | null;
    // Not yet present on GrievanceResource — add once the movement/routing module lands.
    division?: Division | null;
    section?: Section | null;
    project?: {
        id: number;
        title: string;
        district_id: number;
        division_id: number;
        project_type: {
            category: string;
            assigned_role: string[];
            office: string;
        } | null;
    } | null;
    assigned_officer_id?: number | null;
    registered_by?: number | null;
    assigned_officer?: {
        id: number;
        name: string;
        designation?: string;
    } | null;
    current_workflow_step?: {
        id: number;
        name: string;
        role_name: string | null;
        action_type: string;
        approver: { id: number; name: string } | null;
        pending_with: string;
        pending_users: { id: number; name: string }[];
    } | null;
    case_management?: GrievanceCaseManagement | null;
    sla_due_at?: string | null;
    attachments: Attachment[];
    status_histories?: StatusHistory[];
    created_at: string;
}

const statusLabel = (status: string) =>
    GRIEVANCE_STATUS_OPTIONS.find((o) => o.value === status)?.label ??
    status.replace(/_/g, ' ');

const priorityVariant = (
    priority?: string,
): 'default' | 'secondary' | 'outline' | 'destructive' => {
    switch (priority) {
        case 'high':
        case 'sensitive':
            return 'destructive';
        case 'low':
            return 'outline';
        default:
            return 'secondary';
    }
};

export function useGrievanceColumns(
    showWorkflowRouting = false,
    showSlaDue = true,
): ColumnDef<Grievance>[] {
    const { t } = useTranslation();

    const columns: ColumnDef<Grievance>[] = [
        {
            accessorKey: 'reference_no',
            header: ({ column }) => (
                <DataTableColumnHeader
                    column={column}
                    title={t('Formal reference / Tracking no.')}
                />
            ),
            cell: ({ row }) => (
                <span className="font-mono text-xs font-medium">
                    {row.original.reference_no ?? row.original.tracking_no}
                </span>
            ),
        },
        {
            id: 'complainant',
            header: ({ column }) => (
                <DataTableColumnHeader
                    column={column}
                    title={t('Complainant')}
                />
            ),
            cell: ({ row }) =>
                row.original.is_anonymous ? (
                    <Badge variant="outline">{t('Anonymous')}</Badge>
                ) : (
                    <div className="flex flex-col">
                        <span className="font-medium">
                            {row.original.complainant_name ?? '—'}
                        </span>
                        <span className="text-xs text-muted-foreground">
                            {row.original.complainant_phone ??
                                row.original.complainant_email ??
                                ''}
                        </span>
                    </div>
                ),
            enableSorting: false,
        },
        {
            id: 'category',
            header: ({ column }) => (
                <DataTableColumnHeader column={column} title={t('Category')} />
            ),
            cell: ({ row }) => row.original.category?.name_en ?? '—',
            enableSorting: false,
        },
        {
            id: 'channel',
            header: ({ column }) => (
                <DataTableColumnHeader column={column} title={t('Channel')} />
            ),
            cell: ({ row }) => row.original.channel?.name ?? '—',
            enableSorting: false,
        },
        {
            id: 'district',
            header: ({ column }) => (
                <DataTableColumnHeader column={column} title={t('District')} />
            ),
            cell: ({ row }) => row.original.district?.name ?? '—',
            enableSorting: false,
        },
        {
            accessorKey: 'priority',
            header: ({ column }) => (
                <DataTableColumnHeader column={column} title={t('Priority')} />
            ),
            cell: ({ row }) => (
                <Badge variant={priorityVariant(row.original.priority)}>
                    {t(
                        row.original.priority === 'normal' ||
                            row.original.priority === 'medium'
                            ? 'Medium'
                            : row.original.priority === 'sensitive'
                              ? 'Sensitive'
                              : (row.original.priority ?? 'Medium'),
                    )}
                </Badge>
            ),
        },
        {
            accessorKey: 'status',
            header: ({ column }) => (
                <DataTableColumnHeader column={column} title={t('Status')} />
            ),
            cell: ({ row }) => (
                <Badge variant="secondary" className="capitalize">
                    {statusLabel(row.original.status)}
                </Badge>
            ),
        },
        ...(showWorkflowRouting
            ? [
                  {
                      id: 'workflow_routing',
                      header: ({ column }) => (
                          <DataTableColumnHeader
                              column={column}
                              title={t('Current step / Pending with')}
                          />
                      ),
                      cell: ({ row }) => {
                          const step = row.original.current_workflow_step;

                          return step ? (
                              <div className="flex flex-col">
                                  <span className="font-medium">
                                      {step.name}
                                  </span>
                                  <span className="text-xs text-muted-foreground">
                                      {step.pending_users.length
                                          ? step.pending_users
                                                .map((user) => user.name)
                                                .join(', ')
                                          : step.pending_with}
                                      {step.role_name
                                          ? ` · ${step.role_name}`
                                          : ''}
                                  </span>
                              </div>
                          ) : (
                              <span className="text-xs text-muted-foreground">
                                  —
                              </span>
                          );
                      },
                      enableSorting: false,
                  } satisfies ColumnDef<Grievance>,
              ]
            : []),
        {
            id: 'complainant_action',
            header: ({ column }) => (
                <DataTableColumnHeader
                    column={column}
                    title={t('Action accepted by complainant')}
                />
            ),
            cell: ({ row }) => {
                const satisfaction = row.original.complainant_satisfaction;
                const badgeStyle =
                    satisfaction === 'satisfied'
                        ? 'border-green-200 bg-green-50 text-green-700 dark:border-green-900 dark:bg-green-950 dark:text-green-300'
                        : satisfaction === 'not_satisfied'
                          ? 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300'
                          : 'border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300';

                return (
                    <Badge variant="outline" className={badgeStyle}>
                        {satisfaction === 'satisfied'
                            ? t('Satisfied')
                            : satisfaction === 'not_satisfied'
                              ? t('Not satisfied')
                              : t('Not screened by complainant')}
                    </Badge>
                );
            },
            enableSorting: false,
        },
        ...(showSlaDue
            ? [
                  {
                      accessorKey: 'sla_due_at',
                      header: ({ column }) => (
                          <DataTableColumnHeader
                              column={column}
                              title={t('SLA Due')}
                          />
                      ),
                      cell: ({ row }) =>
                          row.original.sla_due_at ? (
                              <DateCell value={row.original.sla_due_at} />
                          ) : (
                              <span className="text-xs text-muted-foreground">
                                  —
                              </span>
                          ),
                  } satisfies ColumnDef<Grievance>,
              ]
            : []),
        {
            accessorKey: 'created_at',
            header: ({ column }) => (
                <DataTableColumnHeader column={column} title={t('Created')} />
            ),
            cell: ({ row }) => <DateCell value={row.original.created_at} />,
        },
    ];

    return columns;
}
