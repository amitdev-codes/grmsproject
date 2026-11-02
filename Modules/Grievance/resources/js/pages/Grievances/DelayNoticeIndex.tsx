import { DataTable } from '@/components/data-table/data-table';
import { Select2Field } from '@/components/form-fields';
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
import type { PaginationMeta } from '@/types/data-table';
import { Link, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { FileText, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { route } from 'ziggy-js';
import IndexLayout from '../../../../../../resources/js/components/index-layout';

interface DelayGrievanceRow {
    id: number;
    reference_no: string;
    complainant_name: string | null;
    status: string;
    investigator: string | null;
    due_at: string | null;
    delay_notices_count: number;
}

interface RegisteredGrievanceOption {
    id: number;
    reference_no: string;
    complainant_name: string | null;
}

export default function DelayNoticeIndex({
    data,
    meta,
    grievances,
    filters,
    registeredGrievances = [],
}: {
    data?: DelayGrievanceRow[];
    meta?: PaginationMeta;
    grievances?: PaginationMeta & { data: DelayGrievanceRow[] };
    filters?: { search?: string };
    registeredGrievances?: RegisteredGrievanceOption[];
}) {
    const { t } = useTranslation();
    const [createDialogOpen, setCreateDialogOpen] = useState(false);
    const [selectedGrievanceId, setSelectedGrievanceId] = useState('');
    const rows = data ?? grievances?.data ?? [];
    const pagination = meta ??
        grievances ?? {
            current_page: 1,
            last_page: 1,
            per_page: 15,
            total: rows.length,
            from: rows.length ? 1 : null,
            to: rows.length || null,
        };
    const columns = useMemo<ColumnDef<DelayGrievanceRow, unknown>[]>(
        () => [
            {
                accessorKey: 'reference_no',
                header: t('Reference'),
                enableSorting: false,
                cell: ({ row }) => (
                    <span className="font-mono">
                        {row.original.reference_no}
                    </span>
                ),
            },
            {
                accessorKey: 'complainant_name',
                header: t('Complainant'),
                enableSorting: false,
                cell: ({ row }) =>
                    row.original.complainant_name ?? t('Anonymous'),
            },
            {
                accessorKey: 'investigator',
                header: t('Investigator'),
                enableSorting: false,
                cell: ({ row }) => row.original.investigator ?? '—',
            },
            {
                accessorKey: 'due_at',
                header: t('Current due date'),
                enableSorting: false,
                cell: ({ row }) => row.original.due_at ?? '—',
            },
            {
                accessorKey: 'delay_notices_count',
                header: t('Delay forms'),
                enableSorting: false,
            },
        ],
        [t],
    );

    return (
        <IndexLayout
            title={t('Appendix 5 (A5) Delay Forms')}
            breadcrumbs={[
                { label: t('Grievance register'), href: '/grievances' },
                { label: t('Delay forms (A5)'), icon: FileText },
            ]}
        >
            <DataTable<DelayGrievanceRow, unknown>
                columns={columns}
                data={rows}
                meta={pagination}
                routes={{ index: 'grievances.delay-notices.index' }}
                title={t('Appendix 5 (A5) Delay Forms')}
                description={t(
                    'Choose a formally registered grievance to record or review its delay forms.',
                )}
                initialSearch={filters?.search ?? ''}
                searchPlaceholder={t('Search by reference or complainant')}
                resourceLabel={t('Create delay form')}
                onCreate={() => {
                    setSelectedGrievanceId('');
                    setCreateDialogOpen(true);
                }}
                enableRowActions
                getRowLabel={(row) => row.reference_no}
                rowActions={(row) => (
                    <Button asChild size="sm" variant="outline">
                        <Link
                            href={route(
                                'grievances.delay-notices.create',
                                row.id,
                            )}
                        >
                            {t('Create / view A5')}
                        </Link>
                    </Button>
                )}
            />
            <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{t('Create delay form')}</DialogTitle>
                        <DialogDescription>
                            {t(
                                'Select the formally registered grievance for this delay form.',
                            )}
                        </DialogDescription>
                    </DialogHeader>
                    <Select2Field
                        id="delay_form_grievance"
                        label={t('Registered grievance')}
                        value={selectedGrievanceId}
                        onChange={setSelectedGrievanceId}
                        options={registeredGrievances.map((grievance) => ({
                            value: String(grievance.id),
                            label: `${grievance.reference_no} — ${grievance.complainant_name ?? t('Anonymous')}`,
                        }))}
                        placeholder={t('Select a grievance')}
                    />
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setCreateDialogOpen(false)}
                        >
                            {t('Cancel')}
                        </Button>
                        <Button
                            type="button"
                            disabled={!selectedGrievanceId}
                            onClick={() => {
                                router.visit(
                                    route(
                                        'grievances.delay-notices.create',
                                        Number(selectedGrievanceId),
                                    ),
                                );
                            }}
                        >
                            <Plus /> {t('Continue')}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </IndexLayout>
    );
}
