import { NumberField, StatusField, TextField } from '@/components/form-fields';
import { FormLayout } from '@/components/form-layout';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useTranslation } from '@/hooks/use-translation';
import { rules, validateForm } from '@/lib/validation';
import { useForm } from '@inertiajs/react';
import { FolderKanban } from 'lucide-react';
import { route } from 'ziggy-js';
import type { ProjectType } from './Columns';

interface ProjectTypeFormProps {
    projectType: ProjectType | null;
    roles: { code: string; name: string }[];
    offices: { code: string; name: string }[];
}

interface FormValues {
    code: string;
    name: string;
    name_st: string;
    category: string;
    assigned_role: string[];
    office: string;
    sort_order: string;
    is_active: '1' | '0';
}

export default function Form({ projectType, roles, offices }: ProjectTypeFormProps) {
    const isEdit = !!projectType;
    const { t } = useTranslation();
    const {
        data,
        setData,
        post,
        transform,
        processing,
        errors,
        setError,
        clearErrors,
    } = useForm<FormValues>({
        code: projectType?.code ?? '',
        name: projectType?.name ?? '',
        name_st: projectType?.name_st ?? '',
        category: projectType?.category ?? 'category1',
        assigned_role: projectType?.assigned_role ?? [],
        office: projectType?.office ?? '',
        sort_order: projectType?.sort_order?.toString() ?? '0',
        is_active: projectType ? (projectType.is_active ? '1' : '0') : '1',
    });

    const submit = (e: React.SyntheticEvent) => {
        e.preventDefault();

        const clientErrors = validateForm(data, {
            code: [rules.required()],
            name: [rules.required()],
            category: [rules.required()],
            office: [rules.required()],
            sort_order: [rules.required()],
        });

        if (data.assigned_role.length === 0) {
            clientErrors.assigned_role = 'Select at least one assigned role.';
        }

        if (Object.keys(clientErrors).length > 0) {
            setError(clientErrors as Record<keyof FormValues, string>);

            return;
        }

        clearErrors();

        const url = isEdit
            ? route('project-types.update', projectType!.id)
            : route('project-types.store');

        transform((formData) => ({
            ...formData,
            ...(isEdit ? { _method: 'put' } : {}),
        }));

        post(url, { preserveScroll: true });
    };

    return (
        <FormLayout
            title={isEdit ? t('Edit Project Type') : t('Create Project Type')}
            description={
                isEdit
                    ? t("Update :name's details.", { name: projectType!.name })
                    : t('Add a new project type to the system.')
            }
            breadcrumbs={[
                {
                    label: t('Project Types'),
                    icon: FolderKanban,
                    href: route('project-types.index'),
                },
                { label: isEdit ? t('Edit Project Type') : t('Create Project Type') },
            ]}
            onSubmit={submit}
            processing={processing}
            submitLabel={isEdit ? t('Save changes') : t('Create Project Type')}
        >
            <TextField
                id="code"
                required
                label={t('Code')}
                value={data.code}
                onChange={(v) => setData('code', v.toUpperCase())}
                error={errors.code}
                placeholder={t('e.g. ROAD, BRIDGE, DRAIN')}
            />
            <TextField
                id="name"
                required
                label={t('Name')}
                value={data.name}
                onChange={(v) => setData('name', v)}
                error={errors.name}
            />
            <TextField
                id="name_st"
                label={t('Name St')}
                value={data.name_st}
                onChange={(v) => setData('name_st', v)}
                error={errors.name_st}
            />
            <div className="space-y-2">
                <Label htmlFor="category">{t('Category')}</Label>
                <Select
                    value={data.category}
                    onValueChange={(value) => setData('category', value)}
                >
                    <SelectTrigger id="category" className="w-full">
                        <SelectValue placeholder={t('Select category')} />
                    </SelectTrigger>
                    <SelectContent>
                        {['category1', 'category2', 'category3', 'category4'].map((category) => (
                            <SelectItem key={category} value={category}>
                                {category}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                {errors.category && <p className="text-sm text-destructive">{errors.category}</p>}
            </div>
            <div className="space-y-2">
                <Label>{t('Assigned roles')}</Label>
                <div className="grid gap-2 sm:grid-cols-2">
                    {roles.map((role) => (
                        <label key={role.code} className="flex items-center gap-2 text-sm">
                            <Checkbox
                                checked={data.assigned_role.includes(role.code)}
                                onCheckedChange={(checked) => {
                                    setData(
                                        'assigned_role',
                                        checked
                                            ? [...data.assigned_role, role.code]
                                            : data.assigned_role.filter((code) => code !== role.code),
                                    );
                                }}
                            />
                            {role.name}
                        </label>
                    ))}
                </div>
                {errors.assigned_role && <p className="text-sm text-destructive">{errors.assigned_role}</p>}
            </div>
            <div className="space-y-2">
                <Label htmlFor="office">{t('Office')}</Label>
                <Select
                    value={data.office}
                    onValueChange={(value) => setData('office', value)}
                >
                    <SelectTrigger id="office" className="w-full">
                        <SelectValue placeholder={t('Select office')} />
                    </SelectTrigger>
                    <SelectContent>
                        {offices.map((office) => (
                            <SelectItem key={office.code} value={office.code}>
                                {office.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                {errors.office && <p className="text-sm text-destructive">{errors.office}</p>}
            </div>
            <NumberField
                id="sort_order"
                required
                label={t('Sort Order')}
                value={data.sort_order}
                onChange={(v) => setData('sort_order', v)}
                error={errors.sort_order}
                placeholder={t('0')}
            />
            <StatusField
                id="is_active"
                label={t('Is Active')}
                value={data.is_active}
                onChange={(v) => setData('is_active', v)}
                error={errors.is_active}
                activeLabel={t('Active')}
                inactiveLabel={t('Inactive')}
            />
        </FormLayout>
    );
}