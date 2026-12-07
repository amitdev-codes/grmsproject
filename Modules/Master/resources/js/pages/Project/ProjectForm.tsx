import {
    NumberField,
    Select2Field,
    TextField,
    TextareaField,
} from '@/components/form-fields';
import { FormLayout } from '@/components/form-layout';
import { useTranslation } from '@/hooks/use-translation';
import { rules, validateForm } from '@/lib/validation';
import { useForm } from '@inertiajs/react';
import { FolderKanban } from 'lucide-react';
import { route } from 'ziggy-js';
import type { Project } from './Columns';

interface LookupOption {
    id: number;
    name: string;
}

interface ProjectFormProps {
    project: Project | null;
    projectTypes: LookupOption[];
    districts: LookupOption[];
}

interface FormValues {
    code: string;
    title: string;
    project_contract_refrence_no: string;
    total_distance_km: string;
    project_location: string;
    description: string;
    project_type_id: string;
    district_id: string;
    contract_amount: string;
    currency: string;
    status: string;
}

export default function Form({
    project,
    projectTypes,
    districts,
}: ProjectFormProps) {
    const isEdit = !!project;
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
        code: project?.code ?? '',
        title: project?.title ?? '',
        project_contract_refrence_no:
            project?.project_contract_refrence_no ?? '',
        total_distance_km: project?.total_distance_km?.toString() ?? '',
        project_location: project?.project_location ?? '',
        description: project?.description ?? '',
        project_type_id: project?.project_type_id
            ? String(project.project_type_id)
            : '',
        district_id: project?.district_id ? String(project.district_id) : '',
        contract_amount: project?.contract_amount?.toString() ?? '',
        currency: project?.currency ?? 'LSL',
        status: project?.status ?? 'planned',
    });

    const submit = (event: React.SyntheticEvent) => {
        event.preventDefault();

        const clientErrors = validateForm(data, {
            code: [rules.required()],
            title: [rules.required()],
        });

        if (Object.keys(clientErrors).length > 0) {
            setError(clientErrors as Record<keyof FormValues, string>);

            return;
        }

        clearErrors();

        const url = isEdit
            ? route('projects.update', project!.id)
            : route('projects.store');

        transform((formData) => ({
            ...formData,
            project_contract_refrence_no:
                formData.project_contract_refrence_no || null,
            total_distance_km: formData.total_distance_km || null,
            project_location: formData.project_location || null,
            description: formData.description || null,
            project_type_id: formData.project_type_id || null,
            district_id: formData.district_id || null,
            contract_amount: formData.contract_amount || null,
            ...(isEdit ? { _method: 'put' } : {}),
        }));

        post(url, { preserveScroll: true });
    };

    const options = (items: LookupOption[]) =>
        items.map((item) => ({ value: String(item.id), label: item.name }));

    return (
        <FormLayout
            title={isEdit ? t('Edit Project') : t('Create Project')}
            description={
                isEdit
                    ? t("Update :name's details.", { name: project!.title })
                    : t('Add a project to the system.')
            }
            breadcrumbs={[
                {
                    label: t('Projects'),
                    icon: FolderKanban,
                    href: route('projects.index'),
                },
                { label: isEdit ? t('Edit Project') : t('Create Project') },
            ]}
            onSubmit={submit}
            processing={processing}
            submitLabel={isEdit ? t('Save changes') : t('Create Project')}
        >
            <TextField
                id="code"
                required
                label={t('Code')}
                value={data.code}
                onChange={(value) => setData('code', value.toUpperCase())}
                error={errors.code}
            />
            <TextField
                id="title"
                required
                label={t('Project name')}
                value={data.title}
                onChange={(value) => setData('title', value)}
                error={errors.title}
            />
            <TextField
                id="project_contract_refrence_no"
                label={t('Project contract reference number')}
                value={data.project_contract_refrence_no}
                onChange={(value) =>
                    setData('project_contract_refrence_no', value)
                }
                error={errors.project_contract_refrence_no}
            />
            <NumberField
                id="total_distance_km"
                label={t('Total distance (km)')}
                value={data.total_distance_km}
                onChange={(value) => setData('total_distance_km', value)}
                error={errors.total_distance_km}
                placeholder="0.00"
            />
            <TextField
                id="project_location"
                label={t('Project location')}
                value={data.project_location}
                onChange={(value) => setData('project_location', value)}
                error={errors.project_location}
            />
            <Select2Field
                id="project_type_id"
                label={t('Project type')}
                value={data.project_type_id}
                onChange={(value) => setData('project_type_id', value)}
                options={options(projectTypes)}
                placeholder={t('Select a project type')}
                error={errors.project_type_id}
            />
            <Select2Field
                id="district_id"
                label={t('District')}
                value={data.district_id}
                onChange={(value) => setData('district_id', value)}
                options={options(districts)}
                placeholder={t('Select a district')}
                error={errors.district_id}
            />
            <NumberField
                id="contract_amount"
                label={t('Contract amount')}
                value={data.contract_amount}
                onChange={(value) => setData('contract_amount', value)}
                error={errors.contract_amount}
            />
            <TextField
                id="currency"
                label={t('Currency')}
                value={data.currency}
                onChange={(value) => setData('currency', value.toUpperCase())}
                error={errors.currency}
            />
            <Select2Field
                id="status"
                label={t('Status')}
                value={data.status}
                onChange={(value) => setData('status', value)}
                options={[
                    { value: 'planned', label: t('Planned') },
                    { value: 'current', label: t('Current') },
                    { value: 'completed', label: t('Completed') },
                    { value: 'archived', label: t('Archived') },
                ]}
                error={errors.status}
            />
            <TextareaField
                id="description"
                label={t('Description')}
                value={data.description}
                onChange={(value) => setData('description', value)}
                error={errors.description}
            />
        </FormLayout>
    );
}
