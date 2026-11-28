import { DataTable } from '@/components/data-table/data-table';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import type { PaginationMeta } from '@/types/data-table';
import { Link, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { FileText, Pencil, Trash2 } from 'lucide-react';
import { useMemo } from 'react';
import { route } from 'ziggy-js';
import IndexLayout from '../../../../../../resources/js/components/index-layout';

interface InvestigationReportRow {
    id: string;
    record_id: number;
    source: 'report' | 'closed_grievance';
    reference_no: string;
    complainant_name: string | null;
    investigating_officer_name: string;
    report_date: string;
    finding: string;
    grievance_details: string;
    investigation_process: string;
    review_details: string;
    proposed_resolution: string | null;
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
                }}
                enableRowActions
                rowActions={(row) => (
                    <>
                        {row.source === 'report' && permissions.edit && (
                            <Button
                                asChild
                                type="button"
                                size="icon"
                                variant="outline"
                                aria-label={t('Edit investigation report')}
                            >
                                <Link
                                    href={route(
                                        'investigation-reports.edit',
                                        row.record_id,
                                    )}
                                >
                                    <Pencil className="h-4 w-4" />
                                </Link>
                            </Button>
                        )}
                        {row.source === 'report' && permissions.delete && (
                            <Button
                                type="button"
                                size="icon"
                                variant="destructive"
                                aria-label={t('Delete investigation report')}
                                onClick={() => {
                                    if (
                                        window.confirm(
                                            t(
                                                'Delete this investigation report?',
                                            ),
                                        )
                                    ) {
                                        router.delete(
                                            route(
                                                'investigation-reports.destroy',
                                                row.record_id,
                                            ),
                                        );
                                    }
                                }}
                            >
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        )}
                    </>
                )}
                viewContent={(row) => (
                    <div className="space-y-5">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <ReportDetail
                                label={t('Reference')}
                                value={row.reference_no}
                            />
                            <ReportDetail
                                label={t('Complainant')}
                                value={row.complainant_name ?? t('Anonymous')}
                            />
                            <ReportDetail
                                label={t('Investigating officer')}
                                value={row.investigating_officer_name}
                            />
                            <ReportDetail
                                label={t('Report date')}
                                value={row.report_date}
                            />
                            <ReportDetail
                                label={t('Finding')}
                                value={row.finding}
                            />
                        </div>
                        <ReportDetail
                            label={t('Details of grievance')}
                            value={row.grievance_details}
                            richText
                        />
                        <ReportDetail
                            label={t('Investigation process')}
                            value={row.investigation_process}
                            richText
                        />
                        <ReportDetail
                            label={t('Review details')}
                            value={row.review_details}
                            richText
                        />
                        {row.proposed_resolution && (
                            <ReportDetail
                                label={t('Proposed resolution')}
                                value={row.proposed_resolution}
                                richText
                            />
                        )}
                    </div>
                )}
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

function ReportDetail({
    label,
    value,
    richText = false,
}: {
    label: string;
    value: string;
    richText?: boolean;
}) {
    return (
        <div>
            <p className="text-xs font-medium text-muted-foreground uppercase">
                {label}
            </p>
            {richText && value ? (
                <div
                    className="mt-1 text-sm whitespace-pre-wrap [&_blockquote]:border-l-2 [&_blockquote]:pl-4 [&_li]:my-1 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-2 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-6"
                    dangerouslySetInnerHTML={{ __html: value }}
                />
            ) : (
                <p className="mt-1 text-sm whitespace-pre-wrap">
                    {value || '—'}
                </p>
            )}
        </div>
    );
}
