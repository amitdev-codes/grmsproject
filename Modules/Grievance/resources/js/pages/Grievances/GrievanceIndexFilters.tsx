import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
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
}: {
    label: string;
    name: string;
    value: string;
    onChange?: (value: string) => void;
    children: ReactNode;
}) {
    return (
        <label className="grid gap-1.5 text-sm">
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
                className="h-9 w-full rounded-md border bg-background px-3 text-sm"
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

    return (
        <Accordion
            type="single"
            collapsible
            className="mb-4 rounded-md border px-4"
        >
            <AccordionItem value="filters" className="border-0">
                <AccordionTrigger className="py-3 hover:no-underline">
                    {t('Filter grievances')}
                </AccordionTrigger>
                <AccordionContent>
                    <form
                        method="get"
                        action={route('grievances.index')}
                        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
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
                        >
                            <option value="">{t('All priorities')}</option>
                            <option value="low">{t('Low')}</option>
                            <option value="medium">{t('Medium')}</option>
                            <option value="high">{t('High')}</option>
                            <option value="sensitive">{t('Sensitive')}</option>
                        </FilterSelect>

                        <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-3">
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
