import { DataTable } from '@/components/data-table/data-table';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { useTranslation } from '@/hooks/use-translation';
import type { DataTableRoutes, PaginationMeta } from '@/types/data-table';
import { router, usePage } from '@inertiajs/react';
import { FileWarning } from 'lucide-react';
import { useState } from 'react';
import { route } from 'ziggy-js';
import IndexLayout from '../../../../../../resources/js/components/index-layout';
import { useGrievanceColumns } from './columns';
import type {
    Grievance,
    Category,
    District,
    Division,
    Section,
} from './columns';
import { GrievanceIndexFilters } from './GrievanceIndexFilters';
import { GrievanceViewContent } from './GrievanceViewContent';

interface ProjectFilterOption {
    id: number;
    title: string;
    district_id: number | null;
    division_id: number | null;
}

interface GrievanceIndexProps {
    data: Grievance[];
    meta: PaginationMeta;
    listType?: 'pending' | 'resolved' | 'rejected' | 'forwarded' | null;
    listTitle?: string;
    isPendingQueue?: boolean;
    canManageDelay?: boolean;
    categories: Category[];
    channels: { id: number; code: string; name: string }[];
    districts: District[];
    divisions: Division[];
    projects: ProjectFilterOption[];
    sections: Section[];
    officers: { id: number; name: string; section_id: number | null }[];
    filters: Record<string, unknown>;
}

const routes: DataTableRoutes = {
    index: 'grievances.index',
    create: 'grievances.create',
    view: 'grievances.show',
    edit: 'grievances.edit',
    destroy: 'grievances.destroy',
    bulkDestroy: 'grievances.bulk-destroy',
    export: 'grievances.export',
};

export default function GrievanceIndex({
    data,
    meta,
    listType = null,
    listTitle = 'Grievances',
    isPendingQueue = false,
    canManageDelay = false,
    categories,
    channels,
    districts,
    divisions,
    projects,
    sections,
    officers,
    filters,
}: GrievanceIndexProps) {
    const { t } = useTranslation();
    const columns = useGrievanceColumns(
        listType === 'pending' || listType === 'forwarded',
        listType !== 'resolved' && listType !== 'pending',
    );
    const page = usePage();
    const auth = page.props.auth as
        | {
              user?: {
                  id?: number;
                  role_names?: string;
                  division_id?: number | null;
                  section_id?: number | null;
                  permissions?: string[];
              };
          }
        | undefined;
    const user = auth?.user;
    const roles =
        auth?.user?.role_names?.split(',').map((role) => role.trim()) ?? [];
    const isAdminReadOnly = roles.some((role) =>
        ['Admin', 'IT Admin', 'Super Admin'].includes(role),
    );
    const isWorkflowOfficer = roles.some((role) =>
        [
            'Director',
            'Division Director',
            'Section Manager',
            'Helpdesk Officer',
        ].includes(role),
    );
    const canCreateGrievance =
        !isWorkflowOfficer &&
        (auth?.user?.permissions?.includes('grievances.create') ?? false);
    const canDeleteGrievance =
        auth?.user?.permissions?.includes('grievances.delete') ?? false;
    const canDeleteAllGrievances =
        canDeleteGrievance &&
        roles.some((role) => ['Admin', 'IT Admin', 'Super Admin'].includes(role));
    const tableRoutes: DataTableRoutes = {
        ...routes,
        view:
            isAdminReadOnly || listType === 'resolved' || listType === 'forwarded'
                ? routes.view
                : undefined,
        edit:
            isAdminReadOnly || listType === 'resolved' || listType === 'forwarded'
                ? undefined
                : routes.edit,
        create:
            canCreateGrievance && listType !== 'resolved'
                ? routes.create
                : undefined,
        bulkDestroy: canDeleteAllGrievances ? routes.bulkDestroy : undefined,
    };
    const [forwarding, setForwarding] = useState<Grievance | null>(null);
    const [destination, setDestination] = useState('');
    const [remarks, setRemarks] = useState('');

    const forwardingMode = forwarding
        ? forwarding.status === 'allocated_division'
            ? 'section'
            : forwarding.status === 'allocated_section'
              ? 'officer'
              : 'division'
        : null;

    const openForwarding = (row: Grievance) => {
        setForwarding(row);
        setDestination('');
        setRemarks('');
    };

    const submitForwarding = () => {
        if (!forwarding || !destination || !forwardingMode) {
            return;
        }

        const endpoint =
            forwardingMode === 'division'
                ? 'grievances.allocate-division'
                : forwardingMode === 'section'
                  ? 'grievances.allocate-section'
                  : 'grievances.assign-officer';
        const field =
            forwardingMode === 'division'
                ? 'division_id'
                : forwardingMode === 'section'
                  ? 'section_id'
                  : 'officer_id';

        router.post(
            route(endpoint, forwarding.id),
            { [field]: destination, remarks },
            {
                preserveScroll: true,
                onSuccess: () => setForwarding(null),
            },
        );
    };

    const workflowActions = (row: Grievance) => {
        const isDirectorQueue =
            roles.includes('Director') &&
            ['submitted', 'reallocation_required'].includes(row.status) &&
            !row.division;
        const isDivisionQueue =
            roles.includes('Division Director') &&
            row.status === 'allocated_division' &&
            row.division?.id === user?.division_id;
        const isSectionQueue =
            roles.includes('Section Manager') &&
            row.status === 'allocated_section' &&
            row.section?.id === user?.section_id;
        const canForward = isDirectorQueue || isDivisionQueue || isSectionQueue;
        const canReject = isDirectorQueue || isSectionQueue;

        return (
            <>
                {canForward && (
                    <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-6 px-2 text-[11px]"
                        onClick={() => openForwarding(row)}
                    >
                        {t('Forward')}
                    </Button>
                )}
                {canReject && (
                    <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        className="h-6 px-2 text-[11px]"
                        onClick={() => {
                            const reason = window.prompt(
                                t('Reason for rejection is required:'),
                            );

                            if (!reason?.trim()) {
                                return;
                            }

                            const endpoint =
                                roles.includes('Section Manager') &&
                                row.status === 'allocated_section'
                                    ? 'grievances.reject-allocation'
                                    : 'grievances.reject';
                            router.post(
                                route(endpoint, row.id),
                                { reason },
                                { preserveScroll: true },
                            );
                        }}
                    >
                        {t('Reject')}
                    </Button>
                )}
            </>
        );
    };

    return (
        <IndexLayout
            title={t(listTitle)}
            breadcrumbs={[{ label: t(listTitle), icon: FileWarning }]}
        >
            <div>
                {isPendingQueue && (
                    <div className="mb-4 rounded-md border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-950 dark:border-blue-900 dark:bg-blue-950/30 dark:text-blue-100">
                        Public grievance form submissions appear in this queue
                        automatically after lodging. The tracking number is
                        available immediately; a formal reference number is
                        assigned after screening.
                    </div>
                )}
                <GrievanceIndexFilters
                    listType={listType}
                    isPendingQueue={isPendingQueue}
                    categories={categories}
                    channels={channels}
                    districts={districts}
                    divisions={divisions}
                    projects={projects}
                    filters={filters}
                />
                <DataTable<Grievance, unknown>
                    columns={columns}
                    data={data}
                    meta={meta}
                    routes={tableRoutes}
                    title={t(listTitle)}
                    searchPlaceholder={t(
                        'Search by tracking number, reference, complainant…',
                    )}
                    resourceLabel={t('New Grievance')}
                    defaultSort="created_at"
                    defaultOrder="desc"
                    getRowLabel={(row) => row.reference_no ?? row.tracking_no}
                    viewContent={
                        listType === 'resolved' || listType === 'forwarded'
                            ? undefined
                            : (row) => (
                                  <GrievanceViewContent
                                      grievance={row}
                                      canManageDelay={canManageDelay}
                                  />
                              )
                    }
                    canDelete={() =>
                        canDeleteAllGrievances && canDeleteGrievance
                    }
                    rowActions={workflowActions}
                />
            </div>
            <Dialog
                open={!!forwarding}
                onOpenChange={(open) => !open && setForwarding(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{t('Forward grievance')}</DialogTitle>
                        <DialogDescription>
                            {forwarding?.reference_no ??
                                forwarding?.tracking_no}{' '}
                            {t('will leave your queue after submission.')}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        <label className="block space-y-1.5 text-sm font-medium">
                            <span>
                                {forwardingMode === 'division'
                                    ? t('Division')
                                    : forwardingMode === 'section'
                                      ? t('Section')
                                      : t('Investigating Officer')}
                            </span>
                            <select
                                className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                                value={destination}
                                onChange={(event) =>
                                    setDestination(event.target.value)
                                }
                            >
                                <option value="">
                                    {t('Select destination')}
                                </option>
                                {forwardingMode === 'division' &&
                                    divisions.map((division) => (
                                        <option
                                            key={division.id}
                                            value={division.id}
                                        >
                                            {division.name}
                                        </option>
                                    ))}
                                {forwardingMode === 'section' &&
                                    sections
                                        .filter(
                                            (section) =>
                                                !forwarding?.division?.id ||
                                                section.division_id ===
                                                    forwarding.division.id,
                                        )
                                        .map((section) => (
                                            <option
                                                key={section.id}
                                                value={section.id}
                                            >
                                                {section.name}
                                            </option>
                                        ))}
                                {forwardingMode === 'officer' &&
                                    officers
                                        .filter(
                                            (officer) =>
                                                !forwarding?.section?.id ||
                                                officer.section_id ===
                                                    forwarding.section.id,
                                        )
                                        .map((officer) => (
                                            <option
                                                key={officer.id}
                                                value={officer.id}
                                            >
                                                {officer.name}
                                            </option>
                                        ))}
                            </select>
                        </label>
                        <label className="block space-y-1.5 text-sm font-medium">
                            <span>{t('Remarks')}</span>
                            <textarea
                                rows={4}
                                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                                value={remarks}
                                onChange={(event) =>
                                    setRemarks(event.target.value)
                                }
                                placeholder={t(
                                    'Add handover or investigation remarks',
                                )}
                            />
                        </label>
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setForwarding(null)}
                        >
                            {t('Cancel')}
                        </Button>
                        <Button
                            disabled={!destination}
                            onClick={submitForwarding}
                        >
                            {t('Submit and forward')}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </IndexLayout>
    );
}
