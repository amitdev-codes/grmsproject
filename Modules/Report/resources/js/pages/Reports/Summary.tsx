import { ReportFilters } from './ReportFilters';
import type { ReportFilterOptions, ReportFilterValues } from './ReportFilters';
import { ReportLayout } from './ReportLayout';
import { ReportTable } from './ReportTable';
import type { ReportRow } from './ReportTable';
import { useTranslation } from '@/hooks/use-translation';

interface SummaryReportProps {
    rows: ReportRow[];
    groupBy: string;
    filters: ReportFilterValues;
    options: ReportFilterOptions;
}

export default function Summary({
    rows,
    groupBy,
    filters,
    options,
}: SummaryReportProps) {
    const { t } = useTranslation();
    const groupLabels: Record<string, string> = {
        year: t('Year'),
        month: t('Month'),
        division: t('Division'),
        category: t('Category type'),
    };
    const groupLabel = groupLabels[groupBy] ?? t('Year');

    return (
        <ReportLayout
            title={t('menu.report_summary')}
            description={t(
                'Filter grievance totals and group them by year, month, division, or category type.',
            )}
        >
            <ReportFilters
                options={options}
                filters={filters}
                groupingOptions={[
                    { value: 'year', label: t('Year') },
                    { value: 'month', label: t('Month') },
                    { value: 'division', label: t('Division') },
                    { value: 'category', label: t('Category type') },
                ]}
            />
            <ReportTable
                title={t('Summary by :group', { group: groupLabel })}
                columns={[
                    { key: 'group', label: groupLabel },
                    { key: 'total', label: t('Total lodged'), align: 'right' },
                    { key: 'pending', label: t('Pending'), align: 'right' },
                    { key: 'resolved', label: t('Resolved'), align: 'right' },
                ]}
                rows={rows}
            />
        </ReportLayout>
    );
}
