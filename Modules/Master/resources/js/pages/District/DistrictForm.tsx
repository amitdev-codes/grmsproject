import { Select2Field, TextField } from '@/components/form-fields';
import { FormLayout } from '@/components/form-layout';
import { useTranslation } from '@/hooks/use-translation';
import { rules, validateForm } from '@/lib/validation';
import { useForm } from '@inertiajs/react';
import { MapPin } from 'lucide-react';
import { route } from 'ziggy-js';
import type { District } from './Columns';

interface DistrictFormProps {
    district: District | null;
    divisions: { id: number; name: string }[];
}

interface FormValues {
    code: string;
    name: string;
    name_st: string;
    division_id: string;
}

export default function Form({ district, divisions }: DistrictFormProps) {
    const isEdit = !!district;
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
        code: district?.code ?? '',
        name: district?.name ?? '',
        name_st: district?.name_st ?? '',
        division_id: district?.division_id ? String(district.division_id) : '',
    });

    const submit = (e: React.SyntheticEvent) => {
        e.preventDefault();

        const clientErrors = validateForm(data, {
            code: [rules.required()],
            name: [rules.required()],
            division_id: [rules.required()],
        });

        if (Object.keys(clientErrors).length > 0) {
            setError(clientErrors as Record<keyof FormValues, string>);

            return;
        }

        clearErrors();

        const url = isEdit
            ? route('districts.update', district!.id)
            : route('districts.store');

        transform((formData) => ({
            ...formData,
            division_id: formData.division_id || null,
            ...(isEdit ? { _method: 'put' } : {}),
        }));

        post(url, { preserveScroll: true });
    };

    return (
        <FormLayout
            title={isEdit ? t('Edit District') : t('Create District')}
            description={
                isEdit
                    ? t("Update :name's details.", { name: district!.name })
                    : t('Add a new district to the system.')
            }
            breadcrumbs={[
                {
                    label: t('Districts'),
                    icon: MapPin,
                    href: route('districts.index'),
                },
                { label: isEdit ? t('Edit District') : t('Create District') },
            ]}
            onSubmit={submit}
            processing={processing}
            submitLabel={isEdit ? t('Save changes') : t('Create District')}
        >
            <TextField
                id="code"
                required
                label={t('Code')}
                value={data.code}
                onChange={(v) => setData('code', v)}
                error={errors.code}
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
            <Select2Field
                id="division_id"
                required
                label={t('Region / Division')}
                value={data.division_id}
                onChange={(value) => setData('division_id', value)}
                options={divisions.map((division) => ({
                    value: String(division.id),
                    label: division.name,
                }))}
                placeholder={t('Select a region or division')}
                error={errors.division_id}
            />
        </FormLayout>
    );
}
