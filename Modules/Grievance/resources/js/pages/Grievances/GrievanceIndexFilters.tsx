import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { Minus, Plus } from 'lucide-react';
import type { ChangeEvent, ReactNode } from 'react';
import { useState } from 'react';
import { route } from 'ziggy-js';
import type { Category, District, Division } from './columns';
import type { Channel } from './columns';

interface ProjectOption {
    id: number;
    title: string;
    district_id: number | null;
    division_id: number | null;
}

interface GrievanceIndexFiltersProps {
    listType?: string | null;
    isPendingQueue: boolean;
    categories: Category[];
    channels: Channel[];
    districts: (District & { division_id: number | null })[];
    divisions: Division[];
    projects: ProjectOption[];
    filters: Record<string, unknown>;
}

function filterValue(filters: Record<string, unknown>, key: string): string {
    const value = filters[key];

    return typeof value === 'string' || typeof value === 'number'
        ? String(value)
        : '';
}

function FilterSelect({
    label,
    name,
    value,
    onChange,
    children,
    compact = false,
}: {
    label: string;
    name: string;
    value: string;
    onChange?: (value: string) => void;
    children: ReactNode;
    compact?: boolean;
}) {
    return (
        <label
            className={`grid gap-1.5 text-sm ${
                compact ? 'lg:col-span-2 lg:text-xs' : ''
            }`}
        >
            <span className="font-medium">{label}</span>
            <select
                name={name}
                {...(onChange
                    ? {
                          value,
                          onChange: (event: ChangeEvent<HTMLSelectElement>) =>
                              onChange(event.target.value),
                      }
                    : { defaultValue: value })}
                className={`h-9 w-full rounded-md border bg-background px-3 text-sm ${
                    compact ? 'lg:h-8 lg:px-2 lg:text-xs' : ''
                }`}
            >
                {children}
            </select>
        </label>
    );
}

export function GrievanceIndexFilters({
    listType,
    isPendingQueue,
    categories,
    channels,
    districts,
    divisions,
    projects,
    filters,
}: GrievanceIndexFiltersProps) {
    const { t } = useTranslation();
    const [region, setRegion] = useState(filterValue(filters, 'division_id'));
    const [district, setDistrict] = useState(
        filterValue(filters, 'district_id'),
    );
    const [project, setProject] = useState(filterValue(filters, 'project_id'));
    const regionId = region ? Number(region) : null;
    const districtId = district ? Number(district) : null;
    const availableDistricts = districts.filter(
        (option) => !regionId || option.division_id === regionId,
    );
    const availableProjects = projects.filter(
        (project) =>
            (!regionId || project.division_id === regionId) &&
            (!districtId || project.district_id === districtId),
    );
    const compactForwardedFilters = listType === 'forwarded';

    return (
        <Accordion
            type="single"
            collapsible
            className="mb-4 overflow-hidden rounded-lg border bg-card"
        >
            <AccordionItem value="filters" className="border-0">
                <AccordionTrigger className="group border-b-0 px-4 py-2.5 hover:no-underline data-[state=open]:border-b [&>svg:last-child]:hidden">
                    <span className="font-semibold">
                        {t('Filter grievances')}
                    </span>
                    <span
                        aria-hidden="true"
                        className="flex size-6 items-center justify-center rounded border text-muted-foreground"
                    >
                        <Plus className="size-4 group-data-[state=open]:hidden" />
                        <Minus className="hidden size-4 group-data-[state=open]:block" />
                    </span>
                </AccordionTrigger>
                <AccordionContent className="px-4 pt-3">
                    <form
                        method="get"
                        action={route('grievances.index')}
                        className={`grid gap-3 sm:grid-cols-2 ${
                            compactForwardedFilters
                                ? 'lg:grid-cols-12'
                                : 'lg:grid-cols-3'
                        }`}
                    >
                        {listType && (
                            <input type="hidden" name="list" value={listType} />
                        )}
                        {isPendingQueue && (
                            <input type="hidden" name="pending" value="1" />
                        )}

                        <FilterSelect
                            label={t('Region')}
                            name="division_id"
                            value={region}
                            compact={compactForwardedFilters}
                            onChange={(value) => {
                                setRegion(value);
                                setDistrict('');
                                setProject('');
                            }}
                        >
                            <option value="">{t('All regions')}</option>
                            {divisions.map((option) => (
                                <option key={option.id} value={option.id}>
                                    {option.name}
                                </option>
                            ))}
                        </FilterSelect>

                        <FilterSelect
                            label={t('District')}
                            name="district_id"
                            value={district}
                            compact={compactForwardedFilters}
                            onChange={(value) => {
                                setDistrict(value);
                                setProject('');
                            }}
                        >
                            <option value="">{t('All districts')}</option>
                            {availableDistricts.map((option) => (
                                <option key={option.id} value={option.id}>
                                    {option.name}
                                </option>
                            ))}
                        </FilterSelect>

                        <FilterSelect
                            label={t('Project')}
                            name="project_id"
                            value={project}
                            compact={compactForwardedFilters}
                            onChange={setProject}
                        >
                            <option value="">{t('All projects')}</option>
                            {availableProjects.map((option) => (
                                <option key={option.id} value={option.id}>
                                    {option.title}
                                </option>
                            ))}
                        </FilterSelect>

                        <FilterSelect
                            label={t('Grievance category')}
                            name="category_id"
                            value={filterValue(filters, 'category_id')}
                            compact={compactForwardedFilters}
                        >
                            <option value="">{t('All categories')}</option>
                            {categories.map((option) => (
                                <option key={option.id} value={option.id}>
                                    {option.name_en}
                                </option>
                            ))}
                        </FilterSelect>

                        <FilterSelect
                            label={t('Channel')}
                            name="channel_id"
                            value={filterValue(filters, 'channel_id')}
                            compact={compactForwardedFilters}
                        >
                            <option value="">{t('All channels')}</option>
                            {channels.map((option) => (
                                <option key={option.id} value={option.id}>
                                    {option.name}
                                </option>
                            ))}
                        </FilterSelect>

                        <FilterSelect
                            label={t('Priority')}
                            name="priority"
                            value={filterValue(filters, 'priority')}
                            compact={compactForwardedFilters}
                        >
                            <option value="">{t('All priorities')}</option>
                            <option value="low">{t('Low')}</option>
                            <option value="medium">{t('Medium')}</option>
                            <option value="high">{t('High')}</option>
                            <option value="sensitive">{t('Sensitive')}</option>
                        </FilterSelect>

                        <div
                            className={`flex items-end gap-2 sm:col-span-2 ${
                                compactForwardedFilters
                                    ? 'lg:col-span-12'
                                    : 'lg:col-span-3'
                            }`}
                        >
                            <Button type="submit">{t('Apply filters')}</Button>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => {
                                    window.location.href = route(
                                        'grievances.index',
                                        {
                                            ...(listType
                                                ? { list: listType }
                                                : {}),
                                            ...(isPendingQueue
                                                ? { pending: 1 }
                                                : {}),
                                        },
                                    );
                                }}
                            >
                                {t('Clear filters')}
                            </Button>
                        </div>
                    </form>
                </AccordionContent>
            </AccordionItem>
        </Accordion>
    );
}
