// components/register/register-form.tsx
import { FileDropzone } from '@/components/file-dropzone';
import { Select2Field, StatusField, TextField } from '@/components/form-fields';
import { PhoneField } from '@/components/form-fields/phone-field';
import { SelectField } from '@/components/form-fields/select-field';
import { TextareaField } from '@/components/form-fields/textarea-field';
import { FormLayout } from '@/components/form-layout';
import { Panel } from '@/components/layout/panel';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { rules, validateForm } from '@/lib/validation';
import { useForm } from '@inertiajs/react';
import { FileWarning, LocateFixed, Loader2 } from 'lucide-react';
import type { ComponentProps } from 'react';
import { route } from 'ziggy-js';
import { useGeolocation } from '../../hooks/use-geolocation';
import { useGrievanceOptions } from '../../hooks/use-grievance-options';
import type {
    RegisterFormProps,
    RegisterFormValues,
} from '../../types/grievance';
import { todayIso } from '../../utils/dates';

type StringField = {
    [K in keyof RegisterFormValues]: RegisterFormValues[K] extends string
        ? K
        : never;
}[keyof RegisterFormValues];

const ANONYMOUS_NULL_FIELDS = [
    'complainant_phone',
    'complainant_email',
    'complainant_title',
    'complainant_first_name',
    'complainant_surname',
    'complainant_address',
    'complainant_postcode',
    'complainant_mobile_phone',
    'preferred_contact_method',
] as const;

export default function RegisterForm({
    categories,
    channels,
    districts,
    divisions,
    sections,
}: RegisterFormProps) {
    const { t } = useTranslation();
    const { yesNo } = useGrievanceOptions();

    const {
        data,
        setData,
        post,
        transform,
        processing,
        errors,
        setError,
        clearErrors,
    } = useForm<RegisterFormValues>({
        grievance_category_id: '',
        channel_id: '',
        district_id: '',
        division_id: '',
        section_id: '',
        priority: 'normal',
        is_anonymous: '0',
        complainant_name: '',
        complainant_title: '',
        complainant_first_name: '',
        complainant_surname: '',
        complainant_phone: '',
        complainant_email: '',
        complainant_address: '',
        complainant_postcode: '',
        complainant_mobile_phone: '',
        complainant_acknowledged: '0',
        complainant_signature_name: '',
        complainant_signature_date: todayIso(),
        preferred_contact_method: '',
        informal_resolution_attempted: '',
        informal_resolution_details: '',
        is_previously_lodged: '0',
        previous_grievance_details: '',
        lodged_with_other_agency: '',
        other_agency_name: '',
        incident_date: '',
        people_involved: '',
        requested_resolution: '',
        description: '',
        remarks: '',
        location_description: '',
        latitude: '',
        longitude: '',
        attachments: [],
    });

    const geo = useGeolocation((latitude, longitude) =>
        setData((cur) => ({ ...cur, latitude, longitude })),
    );

    const isAnonymous = data.is_anonymous === '1';

    /** Props every bound field needs. */
    const bind = (name: StringField) => ({
        id: name,
        value: data[name] as string,
        onChange: (v: string) => setData(name, v as never),
        error: errors[name],
    });
    const text = (
        name: StringField,
        label: string,
        extra: Partial<ComponentProps<typeof TextField>> = {},
    ) => <TextField {...bind(name)} label={label} {...extra} />;

    const categoryOptions = categories.map((c) => ({
        value: String(c.id),
        label: c.is_sensitive ? `${c.name_en} (Sensitive)` : c.name_en,
    }));
    const channelOptions = channels.map((c) => ({
        value: String(c.id),
        label: c.name,
    }));
    const districtOptions = districts.map((d) => ({
        value: String(d.id),
        label: d.name,
    }));
    const divisionOptions = divisions.map((d) => ({
        value: String(d.id),
        label: d.name,
    }));
    const sectionOptions = sections
        .filter(
            (s) =>
                !data.division_id || s.division_id === Number(data.division_id),
        )
        .map((s) => ({ value: String(s.id), label: s.name }));

    const handleCategoryChange = (value: string) => {
        const category = categories.find((c) => String(c.id) === value);

        setData((cur) => ({
            ...cur,
            grievance_category_id: value,
            // suggest the category's division only if none is chosen yet
            division_id:
                !cur.division_id && category?.division_id
                    ? String(category.division_id)
                    : cur.division_id,
        }));
    };

    const submit = (e: React.SyntheticEvent) => {
        e.preventDefault();

        const clientErrors = validateForm(data, {
            grievance_category_id: [rules.required()],
            channel_id: [rules.required()],
            district_id: [rules.required()],
            description: [rules.required()],
        });

        if (data.complainant_acknowledged !== '1') {
            clientErrors.complainant_acknowledged =
                'Confirm the complainant acknowledgement before lodging this grievance.';
        }

        if (Object.keys(clientErrors).length > 0) {
            setError(clientErrors as Record<keyof RegisterFormValues, string>);

            return;
        }

        clearErrors();

        transform((f) => ({
            ...f,
            division_id: f.division_id || null,
            section_id: f.section_id || null,
            ...(isAnonymous
                ? Object.fromEntries(
                      ANONYMOUS_NULL_FIELDS.map((k) => [k, null]),
                  )
                : {}),
            complainant_name: isAnonymous
                ? null
                : [
                      f.complainant_title,
                      f.complainant_first_name,
                      f.complainant_surname,
                  ]
                      .filter(Boolean)
                      .join(' ') ||
                  f.complainant_name ||
                  null,
            complainant_acknowledged: f.complainant_acknowledged === '1',
            complainant_signature_name: f.complainant_signature_name || null,
            // No lat/lng columns on `grievances` yet, so they go into `metadata`.
            metadata:
                f.latitude || f.longitude
                    ? {
                          latitude: f.latitude || null,
                          longitude: f.longitude || null,
                      }
                    : null,
            latitude: undefined,
            longitude: undefined,
        }));

        post(route('grievances.store'), {
            preserveScroll: true,
            forceFormData: true,
        });
    };

    return (
        <FormLayout
            title={t('Register Grievance')}
            description={t(
                'Register a new grievance on behalf of a complainant.',
            )}
            breadcrumbs={[
                {
                    label: t('Grievances'),
                    icon: FileWarning,
                    href: route('grievances.index'),
                },
                { label: t('Register Grievance') },
            ]}
            onSubmit={submit}
            processing={processing}
            submitLabel={t('Register Grievance')}
        >
            <StatusField
                id="is_anonymous"
                label={t('Anonymous Submission')}
                value={data.is_anonymous}
                onChange={(v) => setData('is_anonymous', v)}
                error={errors.is_anonymous}
                activeLabel={t('Anonymous')}
                inactiveLabel={t('Named')}
            />

            {!isAnonymous && (
                <Panel
                    title={t('Complainant details — Appendix 3')}
                    className="col-span-full"
                >
                    <div className="grid gap-4 sm:grid-cols-2">
                        {text('complainant_title', t('Title'))}
                        {text('complainant_first_name', t('First name'))}
                        {text('complainant_surname', t('Surname'))}
                        <PhoneField
                            {...bind('complainant_phone')}
                            label={t('Phone')}
                        />
                        <PhoneField
                            {...bind('complainant_mobile_phone')}
                            label={t('Mobile phone')}
                        />
                        {text('complainant_email', t('Email'))}
                        {text('complainant_address', t('Postal address'))}
                        {text('complainant_postcode', t('Postcode'))}
                        <SelectField
                            {...bind('preferred_contact_method')}
                            label={t('Preferred contact method')}
                            placeholder={t('Select')}
                            options={[
                                { value: 'mobile', label: t('Mobile') },
                                { value: 'phone', label: t('Phone') },
                                { value: 'letter', label: t('Letter') },
                                { value: 'email', label: t('Email') },
                            ]}
                        />
                    </div>
                </Panel>
            )}

            <Panel
                title={t('Incident and resolution — Appendix 3')}
                className="col-span-full"
            >
                <div className="grid gap-4 sm:grid-cols-2">
                    {text('incident_date', t('Incident date'), {
                        type: 'date',
                    })}
                    {text('location_description', t('Incident location'))}
                    <SelectField
                        {...bind('informal_resolution_attempted')}
                        label={t('Have you tried to resolve this informally?')}
                        placeholder={t('Select')}
                        options={yesNo}
                    />
                    {data.informal_resolution_attempted === '1' &&
                        text(
                            'informal_resolution_details',
                            t('Informal resolution attempt details'),
                        )}
                    <SelectField
                        {...bind('is_previously_lodged')}
                        label={t(
                            'Have you previously lodged a grievance about this matter?',
                        )}
                        placeholder={t('Select')}
                        options={yesNo}
                    />
                    {data.is_previously_lodged === '1' &&
                        text(
                            'previous_grievance_details',
                            t('Previous grievance details'),
                        )}
                    <SelectField
                        {...bind('lodged_with_other_agency')}
                        label={t('Have you lodged this with another agency?')}
                        placeholder={t('Select')}
                        options={yesNo}
                    />
                    {data.lodged_with_other_agency === '1' &&
                        text('other_agency_name', t('Other agency name'))}
                    {text('people_involved', t('People involved'))}
                    {text(
                        'requested_resolution',
                        t('What outcome or resolution are you seeking?'),
                    )}
                </div>
            </Panel>

            <Select2Field
                {...bind('grievance_category_id')}
                onChange={handleCategoryChange}
                required
                label={t('Category')}
                options={categoryOptions}
                placeholder={t('Select a category')}
            />
            <Select2Field
                {...bind('channel_id')}
                required
                label={t('Intake Channel')}
                options={channelOptions}
                placeholder={t('How did this complaint reach you?')}
            />
            <Select2Field
                {...bind('district_id')}
                required
                label={t('District')}
                options={districtOptions}
                placeholder={t('Select a district')}
            />
            <Select2Field
                {...bind('division_id')}
                onChange={(v) =>
                    setData((cur) => ({
                        ...cur,
                        division_id: v,
                        section_id: '',
                    }))
                }
                label={t('Division')}
                options={divisionOptions}
                placeholder={t('Select a division')}
            />
            <Select2Field
                {...bind('section_id')}
                label={t('Section')}
                options={sectionOptions}
                placeholder={
                    data.division_id
                        ? t('Select a section')
                        : t('Select a division first')
                }
            />
            <Select2Field
                {...bind('priority')}
                required
                label={t('Priority')}
                options={[
                    { value: 'low', label: t('Low') },
                    { value: 'normal', label: t('Normal') },
                    { value: 'high', label: t('High') },
                ]}
            />

            <TextareaField
                {...bind('description')}
                fullWidth={false}
                required
                rows={5}
                label={t('Description')}
                placeholder={t('Describe the grievance in detail…')}
            />
            <TextareaField
                {...bind('remarks')}
                fullWidth={false}
                rows={4}
                label={t('Workflow notes or rejection reason')}
                placeholder={t('Add investigation notes or handover remarks…')}
            />

            <div className="grid grid-cols-2 gap-3">
                {text('latitude', t('Latitude'), { placeholder: '-29.3167' })}
                {text('longitude', t('Longitude'), { placeholder: '27.4833' })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={geo.capture}
                    disabled={geo.locating}
                >
                    {geo.locating ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                        <LocateFixed className="mr-2 h-4 w-4" />
                    )}
                    {geo.locating ? t('Capturing…') : t('Use my location')}
                </Button>
                <span className="text-xs text-muted-foreground">
                    {t('Auto-capture coordinates from your device.')}
                </span>
            </div>
            {geo.error && (
                <p className="text-sm text-destructive">{geo.error}</p>
            )}

            <Panel
                title={t('Complainant acknowledgement — Appendix 3')}
                className="col-span-full"
            >
                <label className="flex cursor-pointer items-start gap-3 text-sm">
                    <input
                        type="checkbox"
                        checked={data.complainant_acknowledged === '1'}
                        onChange={(e) =>
                            setData(
                                'complainant_acknowledged',
                                e.target.checked ? '1' : '0',
                            )
                        }
                        className="mt-1"
                    />
                    <span>
                        {t(
                            'The complainant confirms that the information above is true and correct to the best of their knowledge. The RD Officer has read or reviewed the statement with them.',
                        )}
                    </span>
                </label>
                {errors.complainant_acknowledged && (
                    <p className="text-sm text-destructive">
                        {errors.complainant_acknowledged}
                    </p>
                )}
                <div className="grid gap-4 sm:grid-cols-2">
                    {!isAnonymous &&
                        text(
                            'complainant_signature_name',
                            t('Complainant signature / typed name'),
                        )}
                    {text(
                        'complainant_signature_date',
                        t('Acknowledgement date'),
                        { type: 'date' },
                    )}
                </div>
            </Panel>

            <div className="col-span-full space-y-3">
                <FileDropzone
                    multiple
                    maxFiles={5}
                    maxSizeMB={20}
                    accept={{
                        'image/*': ['.png', '.jpg', '.jpeg'],
                        'video/*': ['.mp4', '.mov'],
                        'audio/*': ['.mp3', '.wav', '.m4a'],
                        'application/pdf': ['.pdf'],
                    }}
                    value={data.attachments}
                    onChange={(files) => setData('attachments', files)}
                    label={t('Evidence Attachments')}
                    helperText={t(
                        'Images, video, audio or PDF — up to 5 files, 20MB each.',
                    )}
                />
                {errors.attachments && (
                    <p className="-mt-2 text-sm text-destructive">
                        {errors.attachments}
                    </p>
                )}
            </div>
        </FormLayout>
    );
}
