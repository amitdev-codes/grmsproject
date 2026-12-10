import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { router } from '@inertiajs/react';

export interface ReportFilterOptions {
    districts: { id: number; name: string }[];
    divisions: { id: number; name: string }[];
    categories: { id: number; name_en: string; name_st: string | null }[];
    statuses: { value: string; label: string }[];
}

export interface ReportFilterValues {
    district_id: string;
    division_id: string;
    category_id: string;
    status: string;
    group_by?: string;
}

export function ReportFilters({
    options,
    filters,
    groupingOptions,
}: {
    options: ReportFilterOptions;
    filters: ReportFilterValues;
    groupingOptions?: { value: string; label: string }[];
}) {
    const { t, locale } = useTranslation();

    const submit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const params = Object.fromEntries(
            [...formData.entries()].filter(([, value]) => value !== ''),
        );

        router.get(window.location.pathname, params, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    return (
        <form
            onSubmit={submit}
            className="grid gap-2 rounded-lg border bg-card p-3 sm:grid-cols-2 lg:grid-cols-6"
        >
            <label className="space-y-1 text-sm">
                <span className="font-medium">{t('District')}</span>
                <select
                    name="district_id"
                    defaultValue={filters.district_id}
                    className="h-9 w-full rounded-md border bg-background px-3 text-sm"
                >
                    <option value="">{t('All districts')}</option>
                    {options.districts.map((district) => (
                        <option key={district.id} value={district.id}>
                            {district.name}
                        </option>
                    ))}
                </select>
            </label>
            <label className="space-y-1 text-sm">
                <span className="font-medium">{t('Division')}</span>
                <select
                    name="division_id"
                    defaultValue={filters.division_id}
                    className="h-9 w-full rounded-md border bg-background px-3 text-sm"
                >
                    <option value="">{t('All divisions')}</option>
                    {options.divisions.map((division) => (
                        <option key={division.id} value={division.id}>
                            {division.name}
                        </option>
                    ))}
                </select>
            </label>
            <label className="space-y-1 text-sm">
                <span className="font-medium">{t('Category type')}</span>
                <select
                    name="category_id"
                    defaultValue={filters.category_id}
                    className="h-9 w-full rounded-md border bg-background px-3 text-sm"
                >
                    <option value="">{t('All categories')}</option>
                    {options.categories.map((category) => (
                        <option key={category.id} value={category.id}>
                            {locale === 'st'
                                ? category.name_st || category.name_en
                                : category.name_en}
                        </option>
                    ))}
                </select>
            </label>
            <label className="space-y-1 text-sm">
                <span className="font-medium">{t('Status')}</span>
                <select
                    name="status"
                    defaultValue={filters.status}
                    className="h-9 w-full rounded-md border bg-background px-3 text-sm"
                >
                    <option value="">{t('All statuses')}</option>
                    {options.statuses.map((status) => (
                        <option key={status.value} value={status.value}>
                            {t(`menu.${status.value}`) ===
                            `menu.${status.value}`
                                ? t(status.label)
                                : t(`menu.${status.value}`)}
                        </option>
                    ))}
                </select>
            </label>
            {groupingOptions && (
                <label className="space-y-1 text-sm">
                    <span className="font-medium">{t('Group by')}</span>
                    <select
                        name="group_by"
                        defaultValue={filters.group_by ?? 'year'}
                        className="h-9 w-full rounded-md border bg-background px-3 text-sm"
                    >
                        {groupingOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </label>
            )}
            <div className="flex items-end gap-2">
                <Button type="submit" size="sm">
                    {t('Apply filters')}
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                        router.get(
                            window.location.pathname,
                            {},
                            {
                                preserveScroll: true,
                                replace: true,
                            },
                        )
                    }
                >
                    {t('Clear')}
                </Button>
            </div>
        </form>
    );
}
