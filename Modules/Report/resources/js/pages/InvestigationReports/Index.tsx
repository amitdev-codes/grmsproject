import { DataTable } from '@/components/data-table/data-table';
import { Button } from '@/components/ui/button';
import {
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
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
                cell: ({ row }) =>
                    t(
                        row.original.finding
                            .replaceAll('_', ' ')
                            .replace(/^./, (letter) => letter.toUpperCase()),
                    ),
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
                        <DialogHeader className="border-b pr-8 pb-4 text-left">
                            <div className="flex items-start gap-3">
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border bg-primary/10 text-primary">
                                    <FileText className="size-5" />
                                </span>
                                <div className="min-w-0">
                                    <DialogTitle>
                                        {t('Investigation report')}
                                    </DialogTitle>
                                    <DialogDescription className="mt-1 font-mono">
                                        {row.reference_no}
                                    </DialogDescription>
                                </div>
                            </div>
                        </DialogHeader>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <ReportDetail
                                label={t('Name of complainant')}
                                value={row.complainant_name ?? t('Anonymous')}
                            />
                            <ReportDetail
                                label={t('Name of investigating officer')}
                                value={row.investigating_officer_name}
                            />
                            <ReportDetail
                                label={t('Report date')}
                                value={row.report_date}
                            />
                            <ReportDetail
                                label={t('Overall finding')}
                                value={t(
                                    row.finding
                                        .replaceAll('_', ' ')
                                        .replace(/^./, (letter) =>
                                            letter.toUpperCase(),
                                        ),
                                )}
                            />
                        </div>

                        <ReportSection
                            label={t('Details of grievance')}
                            value={row.grievance_details}
                        />
                        <ReportSection
                            label={t('Investigation process')}
                            value={row.investigation_process}
                        />
                        <ReportSection
                            label={t('Review of grievance and reasoning')}
                            value={row.review_details}
                        />
                        {row.proposed_resolution && (
                            <ReportSection
                                label={t('Proposed resolution')}
                                value={row.proposed_resolution}
                            />
                        )}
                    </div>
                )}
                viewDialogClassName="sm:max-w-4xl"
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

function ReportDetail({ label, value }: { label: string; value: string }) {
    return (
        <div className="min-w-0 rounded-lg border bg-muted/20 p-3">
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {label}
            </p>
            <p className="mt-1 text-sm font-medium break-words">
                {value || '—'}
            </p>
        </div>
    );
}

function ReportSection({ label, value }: { label: string; value: string }) {
    return (
        <section className="min-w-0 overflow-hidden rounded-lg border bg-card">
            <h3 className="border-b bg-muted/30 px-4 py-2.5 text-sm font-semibold">
                {label}
            </h3>
            {value ? (
                <div
                    className="px-4 py-3 text-sm leading-relaxed break-words whitespace-pre-wrap [&_blockquote]:border-l-2 [&_blockquote]:pl-4 [&_li]:my-1 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-2 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-6"
                    dangerouslySetInnerHTML={{ __html: value }}
                />
            ) : (
                <p className="px-4 py-3 text-sm text-muted-foreground">—</p>
            )}
        </section>
    );
}
