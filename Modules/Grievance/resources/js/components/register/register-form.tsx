// components/register/register-form.tsx
import { FileDropzone } from '@/components/file-dropzone';
import { Select2Field, StatusField, TextField } from '@/components/form-fields';
import { PhoneField } from '@/components/form-fields/phone-field';
import { SelectField } from '@/components/form-fields/select-field';
import { TextareaField } from '@/components/form-fields/textarea-field';
import { FormLayout } from '@/components/form-layout';
import { Panel } from '@/components/layout/panel';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTranslation } from '@/hooks/use-translation';
import { rules, validateForm } from '@/lib/validation';
import { useForm } from '@inertiajs/react';
import { GisLocationPicker } from '@modules/Frontend/components/grievance/wizard/gis-location-picker';
import { FileWarning, LocateFixed, Loader2, MapPin } from 'lucide-react';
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
}: RegisterFormProps) {
    const { t } = useTranslation();
    const { yesNo } = useGrievanceOptions();
    const titleOptions = [
        { value: 'Mr', label: t('Mr') },
        { value: 'Mrs', label: t('Mrs') },
        { value: 'Miss', label: t('Miss') },
        { value: 'Ms', label: t('Ms') },
        { value: 'Other', label: t('Other') },
    ];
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

    const updateLocation = (latitude: string, longitude: string) => {
        setData((cur) => ({
            ...cur,
            latitude,
            longitude,
        }));
    };

    const geo = useGeolocation(updateLocation);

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

    const textarea = (
        name: StringField,
        label: string,
        extra: Partial<ComponentProps<typeof TextareaField>> = {},
    ) => <TextareaField {...bind(name)} label={label} rows={3} {...extra} />;

    const categoryOptions = categories.map((category) => {
        const label = category.name_st
            ? `${category.name_en} / ${category.name_st}`
            : category.name_en;

        return {
            value: String(category.id),
            label: category.is_sensitive
                ? `${label} (${t('Sensitive')})`
                : label,
        };
    });
    const channelOptions = channels.map((c) => ({
        value: String(c.id),
        label: t(c.name),
    }));

    const handleCategoryChange = (value: string) => {
        setData((cur) => ({ ...cur, grievance_category_id: value }));
    };

    const submit = (e: React.SyntheticEvent) => {
        e.preventDefault();

        const clientErrors = validateForm(data, {
            grievance_category_id: [rules.required()],
            channel_id: [rules.required()],
            district_id: [rules.required()],
            incident_date: [rules.required()],
            description: [rules.required()],
            ...(isAnonymous
                ? {}
                : {
                      complainant_title: [rules.required()],
                      complainant_first_name: [rules.required()],
                      complainant_phone: [rules.required()],
                      complainant_mobile_phone: [rules.required()],
                      complainant_email: [rules.required()],
                      complainant_address: [rules.required()],
                  }),
        });

        if (data.complainant_acknowledged !== '1') {
            clientErrors.complainant_acknowledged = t(
                'Confirm the complainant acknowledgement before lodging this grievance.',
            );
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
            <Panel
                title={t('Category and place')}
                className="col-span-full bg-sky-50/50 dark:bg-sky-950/10"
            >
                <div className="space-y-4">
                    {text('incident_date', t('Incident date'), {
                        type: 'date',
                        required: true,
                        max: todayIso(),
                    })}

                    <Select2Field
                        {...bind('grievance_category_id')}
                        onChange={handleCategoryChange}
                        required
                        label={t('What is this about?')}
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

                    <div
                        className="space-y-4 rounded-md border p-4"
                        style={{ borderColor: 'var(--border)' }}
                    >
                        <div className="flex items-center justify-between gap-3">
                            <Label className="flex items-center gap-1.5 text-sm font-semibold">
                                <MapPin
                                    className="h-4 w-4"
                                    style={{ color: 'var(--accent-dark)' }}
                                />
                                {t('Where did this happen?')}
                            </Label>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={geo.capture}
                                disabled={geo.locating}
                                className="shrink-0 gap-1.5 text-xs"
                            >
                                {geo.locating ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                    <LocateFixed className="h-3.5 w-3.5" />
                                )}
                                {geo.locating
                                    ? t('Capturing…')
                                    : t('Use my location')}
                            </Button>
                        </div>

                        <div>
                            <Label
                                className="mb-2 block text-xs font-medium"
                                style={{ color: 'var(--text-secondary)' }}
                            >
                                {t('District')}
                            </Label>
                            <div className="flex flex-wrap gap-2">
                                {districts.map((d) => {
                                    const selected =
                                        String(d.id) === data.district_id;

                                    return (
                                        <button
                                            key={d.id}
                                            type="button"
                                            aria-pressed={selected}
                                            onClick={() => {
                                                setData(
                                                    'district_id',
                                                    String(d.id),
                                                );
                                            }}
                                            className="rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors"
                                            style={{
                                                borderColor: selected
                                                    ? 'var(--accent-dark)'
                                                    : 'var(--border)',
                                                background: selected
                                                    ? 'var(--accent-dark)'
                                                    : 'var(--bg-raised)',
                                                color: selected
                                                    ? '#FFFFFF'
                                                    : 'var(--text-primary)',
                                            }}
                                        >
                                            {d.name}
                                        </button>
                                    );
                                })}
                            </div>
                            {errors.district_id && (
                                <p className="mt-1 text-sm text-destructive">
                                    {errors.district_id}
                                </p>
                            )}
                        </div>

                        {geo.error && (
                            <p className="text-sm text-destructive">
                                {geo.error}
                            </p>
                        )}

                        <div>
                            <Label className="mb-1.5 block text-xs font-medium">
                                {t('Location details')}
                            </Label>
                            <Input
                                value={data.location_description}
                                onChange={(event) =>
                                    setData(
                                        'location_description',
                                        event.target.value,
                                    )
                                }
                                placeholder={t(
                                    'Landmark, village or nearest town',
                                )}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <Label className="mb-1 block text-xs text-muted-foreground">
                                    {t('Latitude')}
                                </Label>
                                <Input
                                    value={data.latitude}
                                    onChange={(event) =>
                                        setData('latitude', event.target.value)
                                    }
                                    placeholder="-29.316700"
                                    className="font-mono text-xs"
                                />
                            </div>
                            <div>
                                <Label className="mb-1 block text-xs text-muted-foreground">
                                    {t('Longitude')}
                                </Label>
                                <Input
                                    value={data.longitude}
                                    onChange={(event) =>
                                        setData('longitude', event.target.value)
                                    }
                                    placeholder="27.483300"
                                    className="font-mono text-xs"
                                />
                            </div>
                        </div>

                        <div>
                            <Label className="mb-2 block text-xs font-medium">
                                {t('Map location')}
                            </Label>
                            <GisLocationPicker
                                latitude={data.latitude}
                                longitude={data.longitude}
                                onLocationSelect={updateLocation}
                                translations={{
                                    mapLoadError: t(
                                        'The map could not be loaded. You can still enter the coordinates manually.',
                                    ),
                                    mapLoading: t(
                                        'Loading Interactive GIS Map...',
                                    ),
                                    compactLocation: (latitude, longitude) =>
                                        t('Location: :latitude, :longitude', {
                                            latitude,
                                            longitude,
                                        }),
                                    selectedLocation: (latitude, longitude) =>
                                        t(
                                            'Selected Location: Lat :latitude, Lng :longitude',
                                            { latitude, longitude },
                                        ),
                                    clickToAdjust: t('Click map to adjust'),
                                    selectLocation: t(
                                        'Click anywhere on map to select location coordinates',
                                    ),
                                    noCoordinates: t(
                                        'No map coordinates provided',
                                    ),
                                }}
                            />
                        </div>
                    </div>
                </div>
            </Panel>

            <Panel
                title={t('Incident and resolution — Appendix 3')}
                className="col-span-full bg-violet-50/40 dark:bg-violet-950/10"
            >
                <div className="space-y-4">
                    <div
                        className={
                            data.informal_resolution_attempted === '1'
                                ? 'grid gap-4 sm:grid-cols-2'
                                : 'grid gap-4'
                        }
                    >
                        <SelectField
                            {...bind('informal_resolution_attempted')}
                            label={t(
                                'Have you tried to resolve this informally?',
                            )}
                            placeholder={t('Select')}
                            options={yesNo}
                        />
                        {data.informal_resolution_attempted === '1' &&
                            textarea(
                                'informal_resolution_details',
                                t('Informal resolution attempt details'),
                            )}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <SelectField
                            {...bind('is_previously_lodged')}
                            label={t(
                                'Have you previously lodged a grievance about this matter?',
                            )}
                            placeholder={t('Select')}
                            options={yesNo}
                        />
                        {data.is_previously_lodged === '1' &&
                            textarea(
                                'previous_grievance_details',
                                t('Previous grievance details'),
                            )}

                        <SelectField
                            {...bind('lodged_with_other_agency')}
                            label={t(
                                'Have you lodged this with another agency?',
                            )}
                            placeholder={t('Select')}
                            options={yesNo}
                        />
                        {data.lodged_with_other_agency === '1' &&
                            text('other_agency_name', t('Other agency name'))}

                        {text('people_involved', t('People involved'))}

                        {textarea(
                            'requested_resolution',
                            t('What outcome or resolution are you seeking?'),
                            { fullWidth: true },
                        )}
                    </div>

                    {textarea('description', t('Description'), {
                        fullWidth: false,
                        required: true,
                        rows: 5,
                        placeholder: t('Describe the grievance in detail…'),
                    })}
                </div>
            </Panel>
            <Panel
                title={t('Evidence Attachments')}
                className="col-span-full bg-amber-50/40 dark:bg-amber-950/10"
            >
                <div className="space-y-3">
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
            </Panel>

            <Panel
                title={t('Complainant details — Appendix 3')}
                className="col-span-full bg-emerald-50/40 dark:bg-emerald-950/10"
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

                {!isAnonymous ? (
                    <div className="grid gap-4 sm:grid-cols-2">
                        <SelectField
                            {...bind('complainant_title')}
                            label={t('Title')}
                            placeholder={t('Select')}
                            options={titleOptions}
                            required
                        />
                        {text('complainant_first_name', t('First name'), {
                            required: true,
                        })}
                        {text('complainant_surname', t('Surname'))}
                        <PhoneField
                            {...bind('complainant_phone')}
                            label={t('Phone')}
                            countryLocked
                            maxDigits={8}
                            required
                        />
                        <PhoneField
                            {...bind('complainant_mobile_phone')}
                            label={t('Mobile phone')}
                            countryLocked
                            maxDigits={8}
                            required
                        />
                        {text('complainant_email', t('Email'), {
                            required: true,
                        })}
                        {text('complainant_address', t('Postal address'), {
                            required: true,
                        })}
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
                ) : (
                    <p
                        className="text-sm"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        {t(
                            'Anonymous submission — complainant details will not be recorded.',
                        )}
                    </p>
                )}
            </Panel>

            <Panel
                title={t('Complainant acknowledgement — Appendix 3')}
                className="col-span-full bg-indigo-50/40 dark:bg-indigo-950/10"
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
        </FormLayout>
    );
}
