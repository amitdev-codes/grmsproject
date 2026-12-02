import { FileDropzone } from '@/components/file-dropzone';
import {
    ConfirmPasswordField,
    PasswordField,
    Select2Field,
    TextField,
    TextareaField,
    StatusField,
} from '@/components/form-fields';
import { PhoneField } from '@/components/form-fields/phone-field';
import { FormLayout } from '@/components/form-layout';
import { Label } from '@/components/ui/label';
import { useTranslation } from '@/hooks/use-translation';
import { rules, validateForm } from '@/lib/validation';
import { useForm } from '@inertiajs/react';
import { Users } from 'lucide-react';
import { route } from 'ziggy-js';
import type { User } from './columns';

interface LookupOption {
    id: number;
    name: string;
}

interface UserFormProps {
    user: User | null;
    roles: string[];
    districts: LookupOption[];
    projects: { id: number; code: string; title: string; district_id: number | null }[];
    offices: LookupOption[];
}

interface FormValues {
    first_name: string;
    middle_name: string;
    last_name: string;
    username: string;
    email: string;
    phone: string;
    status: '1' | '0';
    password: string;
    password_confirmation: string;
    bio: string;
    district_id: string;
    role: string;
    office_id: string;
    project_id: string;
    avatar: File[];
    remove_avatar: boolean;
}

/** Local helper: LookupOption[] -> ComboboxOption[] */
function toOptions(items: LookupOption[]) {
    return items.map((item) => ({ value: String(item.id), label: item.name }));
}

export default function Form({
    user,
    roles,
    districts,
    projects,
    offices,
}: UserFormProps) {
    const isEdit = !!user;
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
        first_name: user?.first_name ?? '',
        middle_name: user?.middle_name ?? '',
        last_name: user?.last_name ?? '',
        username: user?.username ?? '',
        email: user?.email ?? '',
        phone: user?.phone ?? '',
        status: user ? (user.status ? '1' : '0') : '1',
        password: '',
        password_confirmation: '',
        bio: user?.bio ?? '',
        district_id: user?.district_id ? String(user.district_id) : '',
        role: user?.roles?.[0]?.name ?? '',
        office_id: user?.office_id ? String(user.office_id) : '',
        project_id: user?.project_id ? String(user.project_id) : '',
        avatar: [],
        remove_avatar: false,
    });

    const submit = (e: React.SyntheticEvent) => {
        e.preventDefault();

        const clientErrors = validateForm(data, {
            first_name: [rules.required()],
            last_name: [rules.required()],
            username: [rules.required()],
            email: [rules.required()],
            phone: [rules.required(), rules.phoneDigits(8)],
            role: [rules.required()],
            office_id: [rules.required()],
            district_id: [rules.required()],
            ...(requiresProject(data.role)
                ? { project_id: [rules.required()] }
                : {}),
            ...(!isEdit ? { password: [rules.required()] } : {}),
        });

        if (Object.keys(clientErrors).length > 0) {
            setError(clientErrors as Record<keyof FormValues, string>);

            return;
        }

        clearErrors();

        const url = isEdit
            ? route('users.update', user!.id)
            : route('users.store');

        transform((formData) => ({
            ...formData,
            avatar: formData.avatar[0] ?? null,
            district_id: formData.district_id || null,
            project_id: formData.project_id || null,
            office_id: formData.office_id || null,
            ...(isEdit ? { _method: 'put' } : {}),
        }));

        post(url, { forceFormData: true, preserveScroll: true });
    };

    const roleOptions = roles.map((role) => ({ value: role, label: role }));
    const districtProjects = projects.filter(
        (project) => String(project.district_id ?? '') === data.district_id,
    );
    const projectOptions = districtProjects.map((project) => ({
        value: String(project.id),
        label: `${project.code} — ${project.title}`,
    }));

    return (
        <FormLayout
            title={isEdit ? t('Edit User') : t('Create User')}
            description={
                isEdit
                    ? t("Update :name's details.", {
                          name: user!.username || user!.name,
                      })
                    : t('Add a new user to the system.')
            }
            breadcrumbs={[
                { label: t('Users'), icon: Users, href: route('users.index') },
                { label: isEdit ? t('Edit User') : t('Create User') },
            ]}
            onSubmit={submit}
            processing={processing}
            submitLabel={isEdit ? t('Save changes') : t('Create user')}
        >
            <div className="col-span-full grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <TextField
                    id="first_name"
                    required
                    label={t('First name')}
                    value={data.first_name}
                    onChange={(v) => setData('first_name', v)}
                    error={errors.first_name}
                />
                <TextField
                    id="middle_name"
                    label={t('Middle name')}
                    value={data.middle_name}
                    onChange={(v) => setData('middle_name', v)}
                    error={errors.middle_name}
                />
                <TextField
                    id="last_name"
                    required
                    label={t('Last name')}
                    value={data.last_name}
                    onChange={(v) => setData('last_name', v)}
                    error={errors.last_name}
                />
            </div>

            <div className="col-span-full grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <TextField
                    id="username"
                    required
                    label={t('Username')}
                    value={data.username}
                    onChange={(v) => setData('username', v)}
                    error={errors.username}
                />
                <TextField
                    id="email"
                    type="email"
                    required
                    label={t('Email')}
                    value={data.email}
                    onChange={(v) => setData('email', v)}
                    error={errors.email}
                />
                <PhoneField
                    id="phone"
                    required
                    label={t('Phone')}
                    value={data.phone}
                    onChange={(v) => setData('phone', v)}
                    error={errors.phone}
                    defaultCountry="LS"
                    countryLocked
                    maxDigits={8}
                    helperText={`${data.phone.replace(/\D/g, '').replace(/^266/, '').length}/8 digits (Lesotho)`}
                />
            </div>

            <div className="col-span-full grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Select2Field
                    id="office_id"
                    required
                    label={t('Office')}
                    value={data.office_id}
                    onChange={(value) => setData('office_id', value)}
                    options={toOptions(offices)}
                    placeholder={t('Select an office')}
                    error={errors.office_id}
                />
                <Select2Field
                    id="role"
                    required
                    label={t('Role')}
                    value={data.role}
                    onChange={(value) => setData('role', value)}
                    options={roleOptions}
                    placeholder={t('Select a role')}
                    error={errors.role}
                />
                <Select2Field
                    id="district"
                    required
                    label={t('District')}
                    value={data.district_id}
                    onChange={(value) =>
                        setData((current) => ({
                            ...current,
                            district_id: value,
                            project_id: '',
                        }))
                    }
                    options={toOptions(districts)}
                    placeholder={t('Select a district')}
                    error={errors.district_id}
                />
            </div>

            <div className="col-span-full grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Select2Field
                    id="project_id"
                    required={requiresProject(data.role)}
                    label={t('Project assignment')}
                    value={data.project_id}
                    onChange={(value) => setData('project_id', value)}
                    options={projectOptions}
                    placeholder={data.district_id ? t('Select a project') : t('Select a district first')}
                    disabled={!data.district_id}
                    error={errors.project_id}
                />
                <PasswordField
                    id="password"
                    label={isEdit ? t('New password (optional)') : t('Password')}
                    value={data.password}
                    onChange={(value) => setData('password', value)}
                    placeholder={isEdit ? t('Leave blank to keep current password') : undefined}
                    error={errors.password}
                />
                <ConfirmPasswordField
                    id="password_confirmation"
                    label={t('Confirm Password')}
                    value={data.password_confirmation}
                    onChange={(value) => setData('password_confirmation', value)}
                    passwordValue={data.password}
                    error={errors.password_confirmation}
                />
            </div>

            <div className="col-span-full grid grid-cols-1 gap-4 lg:grid-cols-3">
                <div className="lg:col-span-2">
                    <TextareaField
                        id="bio"
                        label={t('Bio')}
                        value={data.bio}
                        onChange={(value) => setData('bio', value)}
                        error={errors.bio}
                    />
                </div>
                <div className="flex flex-col gap-1.5">
                    <Label>{t('Avatar')}</Label>
                    <FileDropzone
                        value={data.avatar}
                        onChange={(files) => {
                            setData('avatar', files);
                            if (files.length > 0) setData('remove_avatar', false);
                        }}
                        existingPreviewUrl={data.remove_avatar ? null : user?.avatar_url}
                        onRemoveExisting={() => setData('remove_avatar', true)}
                        accept={{ 'image/*': ['.png', '.jpg', '.jpeg'] }}
                        maxSizeMB={2}
                        helperText={t('PNG or JPG, up to 2MB — drag & drop or click to upload')}
                    />
                    {errors.avatar && <p className="text-sm text-destructive">{errors.avatar}</p>}
                </div>
            </div>

            <div className="col-span-full grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <StatusField
                    id="status"
                    label={t('Status')}
                    value={data.status}
                    onChange={(value) => setData('status', value)}
                    error={errors.status}
                    activeLabel={t('Active')}
                    inactiveLabel={t('Inactive')}
                />
            </div>
        </FormLayout>
    );
}

function requiresProject(role: string): boolean {
    return [
        'Community Liaison Officer',
        'RD Consultant',
        'Project Supervisor',
        'Environmental Control Officer',
    ].includes(role);
}
