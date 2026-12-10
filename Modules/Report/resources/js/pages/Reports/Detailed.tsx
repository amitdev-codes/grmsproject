import { Link } from '@inertiajs/react';
import { useTranslation } from '@/hooks/use-translation';
import { ReportFilters } from './ReportFilters';
import type { ReportFilterOptions, ReportFilterValues } from './ReportFilters';
import { ReportLayout } from './ReportLayout';

interface FinalizedGrievance {
    id: number;
    reference_no: string;
    status: string;
    created_at: string;
    closed_at: string | null;
    category: string | null;
    division: string | null;
    approved_at: string | null;
    approver: string | null;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface DetailedReportProps {
    filters: ReportFilterValues;
    options: ReportFilterOptions;
    grievances: {
        data: FinalizedGrievance[];
        current_page: number;
        last_page: number;
        total: number;
        links: PaginationLink[];
    };
}

function formatDate(value: string | null): string {
    if (!value) {
        return '—';
    }

    return new Intl.DateTimeFormat(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    }).format(new Date(value));
}

export default function Detailed({
    grievances,
    filters,
    options,
}: DetailedReportProps) {
    const { t } = useTranslation();

    return (
        <ReportLayout
            title={t('menu.report_detailed')}
            description={t(
                'Grievances that have reached a resolved or closed status, or have an approved resolution.',
            )}
        >
            <ReportFilters options={options} filters={filters} />
            <section className="overflow-hidden rounded-lg border bg-card">
                <div className="dt-table-wrapper rounded-none border-0">
                    <div className="dt-table-scroll max-h-none overflow-x-auto">
                        <table className="w-full min-w-[900px] text-left text-sm">
                            <thead className="dt-thead">
                                <tr className="dt-thead-row">
                                    {[
                                        t('Reference'),
                                        t('Category type'),
                                        t('Division'),
                                        t('Status'),
                                        t('Date lodged'),
                                        t('Finalized / approved'),
                                        t('Approved by'),
                                    ].map((column) => (
                                        <th
                                            key={column}
                                            scope="col"
                                            className="dt-th h-9 px-4 py-2 text-left text-[11px] font-semibold tracking-wide uppercase"
                                        >
                                            {column}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {grievances.data.length ? (
                                    grievances.data.map((grievance) => (
                                        <tr
                                            key={grievance.id}
                                            className="dt-row"
                                        >
                                            <td className="dt-td px-4 py-2.5 font-mono text-xs font-medium">
                                                {grievance.reference_no}
                                            </td>
                                            <td className="dt-td px-4 py-2.5">
                                                {grievance.category ?? '—'}
                                            </td>
                                            <td className="dt-td px-4 py-2.5">
                                                {grievance.division ?? '—'}
                                            </td>
                                            <td className="dt-td px-4 py-2.5 capitalize">
                                                {t(
                                                    `menu.${grievance.status}`,
                                                ) === `menu.${grievance.status}`
                                                    ? t(
                                                          grievance.status.replaceAll(
                                                              '_',
                                                              ' ',
                                                          ),
                                                      )
                                                    : t(
                                                          `menu.${grievance.status}`,
                                                      )}
                                            </td>
                                            <td className="dt-td px-4 py-2.5">
                                                {formatDate(
                                                    grievance.created_at,
                                                )}
                                            </td>
                                            <td className="dt-td px-4 py-2.5">
                                                {formatDate(
                                                    grievance.approved_at ??
                                                        grievance.closed_at,
                                                )}
                                            </td>
                                            <td className="dt-td px-4 py-2.5">
                                                {grievance.approver ?? '—'}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className="px-4 py-12 text-center text-sm text-muted-foreground"
                                        >
                                            {t(
                                                'No finalized grievances found.',
                                            )}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
                {grievances.last_page > 1 && (
                    <nav
                        aria-label={t('Detailed report pages')}
                        className="flex flex-wrap items-center justify-center gap-1 border-t bg-muted/10 p-3"
                    >
                        {grievances.links.map((link, index) => (
                            <Link
                                key={`${link.label}-${index}`}
                                href={link.url ?? '#'}
                                preserveScroll
                                aria-disabled={!link.url}
                                className={`inline-flex min-w-8 items-center justify-center rounded-md border px-3 py-1.5 text-sm transition-colors ${
                                    link.active
                                        ? 'border-primary bg-primary font-medium text-primary-foreground'
                                        : 'bg-background text-foreground hover:bg-muted'
                                } ${link.url ? '' : 'pointer-events-none opacity-50'}`}
                            >
                                {link.label
                                    .replace(/<[^>]*>/g, '')
                                    .replaceAll('&laquo;', '«')
                                    .replaceAll('&raquo;', '»')
                                    .replace('Previous', t('Previous'))
                                    .replace('Next', t('Next'))}
                            </Link>
                        ))}
                    </nav>
                )}
            </section>
        </ReportLayout>
    );
}
