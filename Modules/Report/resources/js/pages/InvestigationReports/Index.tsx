import { DataTable } from '@/components/data-table/data-table';
import { useTranslation } from '@/hooks/use-translation';
import type { PaginationMeta } from '@/types/data-table';
import type { ColumnDef } from '@tanstack/react-table';
import { FileText } from 'lucide-react';
import { useMemo } from 'react';
import IndexLayout from '../../../../../../resources/js/components/index-layout';

interface InvestigationReportRow {
    id: number;
    reference_no: string;
    complainant_name: string | null;
    investigating_officer_name: string;
    report_date: string;
    finding: string;
    updated_by: string | null;
}

export default function InvestigationReportIndex({
    data,
    meta,
    filters,
    permissions,
}: {
    data: InvestigationReportRow[];
    meta: PaginationMeta;
    filters: { search: string };
    permissions: { create: boolean; edit: boolean; delete: boolean };
}) {
    const { t } = useTranslation();
    const columns = useMemo<ColumnDef<InvestigationReportRow, unknown>[]>(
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
                accessorKey: 'investigating_officer_name',
                header: t('Investigating officer'),
                enableSorting: false,
            },
            {
                accessorKey: 'report_date',
                header: t('Report date'),
                enableSorting: false,
            },
            {
                accessorKey: 'finding',
                header: t('Finding'),
                enableSorting: false,
                cell: ({ row }) => t(row.original.finding.replaceAll('_', ' ')),
            },
        ],
        [t],
    );

    return (
        <IndexLayout
            title={t('Investigation reports (A6)')}
            breadcrumbs={[
                { label: t('Reports'), href: '/reports' },
                { label: t('Investigation reports (A6)'), icon: FileText },
            ]}
        >
            <DataTable<InvestigationReportRow, unknown>
                columns={columns}
                data={data}
                meta={meta}
                routes={{
                    index: 'investigation-reports.index',
                    ...(permissions.create
                        ? { create: 'investigation-reports.create' }
                        : {}),
                    view: 'investigation-reports.show',
                    ...(permissions.edit
                        ? { edit: 'investigation-reports.edit' }
                        : {}),
                    ...(permissions.delete
                        ? { destroy: 'investigation-reports.destroy' }
                        : {}),
                }}
                title={t('Appendix 6 (A6) Investigation Reports')}
                description={t(
                    'Create and manage the investigating officer’s report for a registered grievance.',
                )}
                initialSearch={filters.search}
                searchPlaceholder={t(
                    'Search by reference, complainant or investigator',
                )}
                resourceLabel={t('New investigation report')}
                defaultSort="report_date"
                defaultOrder="desc"
                getRowLabel={(row) => row.reference_no}
                canDelete={() => permissions.delete}
            />
        </IndexLayout>
    );
}
