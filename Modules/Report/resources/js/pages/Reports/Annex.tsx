import { ReportFilters } from './ReportFilters';
import type { ReportFilterOptions, ReportFilterValues } from './ReportFilters';
import { ReportLayout } from './ReportLayout';
import { ReportTable } from './ReportTable';
import type { ReportRow } from './ReportTable';
import { useTranslation } from '@/hooks/use-translation';

export default function Annex({
    byCategory,
    filters,
    options,
}: {
    byCategory: ReportRow[];
    filters: ReportFilterValues;
    options: ReportFilterOptions;
}) {
    const { t } = useTranslation();

    return (
        <ReportLayout
            title={t('menu.report_annex')}
            description={t(
                'Category-wise grievance totals, including current pending and resolved cases.',
            )}
        >
            <ReportFilters options={options} filters={filters} />
            <ReportTable
                title={t('Grievances by category type')}
                columns={[
                    { key: 'category', label: t('Category type') },
                    { key: 'total', label: t('Total lodged'), align: 'right' },
                    { key: 'pending', label: t('Pending'), align: 'right' },
                    { key: 'resolved', label: t('Resolved'), align: 'right' },
                ]}
                rows={byCategory}
            />
        </ReportLayout>
    );
}
