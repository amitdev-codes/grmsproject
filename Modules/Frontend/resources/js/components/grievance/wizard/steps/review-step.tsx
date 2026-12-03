import { Alert, AlertDescription } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import type { ReactNode } from 'react';
import {
    ClipboardList,
    Link2,
    MapPinned,
    Paperclip,
    UserRound,
} from 'lucide-react';
import { DANGER } from '@modules/Frontend/constants/grievance';
import { useGrievanceMeta } from '@modules/Frontend/context/grievance-meta';
import { useGrievanceText } from '@modules/Frontend/hooks/use-grievance-text';
import {
    getContactName,
    getPreferredContactMethodKey,
} from '@modules/Frontend/lib/grievance/contact';
import type { PendingFile } from '@modules/Frontend/types/grievance';
import type { StepProps } from '@modules/Frontend/types/grievance-form';
import { CaptchaWidget } from '../captcha-widget';
import { GisLocationPicker } from '../gis-location-picker';
import { FilePreview } from './attachments-step';

const subtle = { color: 'var(--text-secondary)' };

function Row({
    label,
    children,
    mono,
}: {
    label: ReactNode;
    children: ReactNode;
    mono?: boolean;
}) {
    return (
        <div className="flex items-start justify-between gap-4 border-b border-border/50 py-1.5 last:border-0">
            <dt style={subtle}>{label}</dt>
            <dd
                className={`max-w-[65%] text-right font-medium break-words ${mono ? 'font-mono text-xs' : ''}`}
            >
                {children}
            </dd>
        </div>
    );
}

function Block({ label, children }: { label: ReactNode; children: ReactNode }) {
    return (
        <div className="space-y-1.5">
            <dt className="text-xs font-medium" style={subtle}>
                {label}
            </dt>
            <dd>{children}</dd>
        </div>
    );
}

function SummarySection({
    icon: Icon,
    title,
    children,
    className = '',
}: {
    icon: typeof ClipboardList;
    title: string;
    children: ReactNode;
    className?: string;
}) {
    return (
        <section
            className={`min-w-0 rounded-lg border p-3.5 ${className}`}
            style={{
                borderColor: 'var(--border)',
                background:
                    'color-mix(in srgb, var(--accent) 5%, var(--bg-raised))',
            }}
        >
            <h3 className="mb-2.5 flex items-center gap-2 text-sm font-semibold">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-background/80 text-primary">
                    <Icon className="size-4" />
                </span>
                {title}
            </h3>
            {children}
        </section>
    );
}

function ConsentBox({
    id,
    checked,
    onChange,
    required = true,
    children,
}: {
    id: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
    required?: boolean;
    children: ReactNode;
}) {
    return (
        <div
            className="flex min-w-0 items-start gap-3 rounded-md border p-4 text-sm leading-relaxed"
            style={{ borderColor: 'var(--border)' }}
        >
            <Checkbox
                id={id}
                checked={checked}
                aria-required={required}
                onCheckedChange={(c) => onChange(c === true)}
                className="mt-0.5"
            />
            <Label htmlFor={id} className="min-w-0 flex-1 cursor-pointer">
                {children}
            </Label>
        </div>
    );
}

export function ReviewStep({
    form,
    setField,
    files,
    error,
    onCaptcha,
}: StepProps & {
    files: PendingFile[];
    error: string | null;
    onCaptcha: (token: string) => void;
}) {
    const gp = useGrievanceText();
    const { categories, districts } = useGrievanceMeta();

    const category = categories.find((c) => c.id === form.category_id);
    const district = districts.find((d) => d.id === form.district_id);
    const regionName = district?.division_name;
    const contactName = getContactName(form);
    const validFiles = files.filter((f) => !f.error);
    const methodKey = getPreferredContactMethodKey(
        form.preferred_contact_method,
    );
    const yn = (v: boolean | null) => (v === null ? '—' : v ? gp.yes : gp.no);

    return (
        <div className="space-y-5">
            <div className="grid gap-3 md:grid-cols-2">
                <SummarySection icon={MapPinned} title="Incident location">
                    <dl className="space-y-1 text-sm">
                        <Row label={gp.category}>{category?.name}</Row>
                        <Row label={gp.district}>{district?.name}</Row>
                        {regionName && (
                            <Row label={gp.region}>{regionName}</Row>
                        )}
                        {form.location_description && (
                            <Row label="Location">
                                {form.location_description}
                            </Row>
                        )}
                    </dl>
                    {(form.latitude || form.longitude) && (
                        <div
                            className="mt-3 overflow-hidden rounded-md border bg-background/60"
                            style={{ borderColor: 'var(--border)' }}
                        >
                            <div
                                className="flex items-center gap-1.5 border-b px-2.5 py-1.5 text-xs font-medium"
                                style={{ borderColor: 'var(--border)' }}
                            >
                                <MapPinned className="size-3.5 text-primary" />{' '}
                                Map snapshot
                            </div>
                            <GisLocationPicker
                                latitude={form.latitude}
                                longitude={form.longitude}
                                onLocationSelect={() => {}}
                                interactive={false}
                                compact
                            />
                        </div>
                    )}
                </SummarySection>

                <SummarySection icon={UserRound} title="Complainant">
                    <dl className="space-y-1 text-sm">
                        <Row label="Filing as">
                            {form.is_anonymous
                                ? 'Anonymous'
                                : contactName || 'Named complainant'}
                        </Row>
                        {!form.is_anonymous && (
                            <>
                                {(form.complainant_title ||
                                    form.complainant_address ||
                                    form.complainant_postcode) && (
                                    <Block label={gp.personalDetails}>
                                        {form.complainant_title &&
                                            `${form.complainant_title} `}
                                        {contactName}
                                        {form.complainant_address &&
                                            ` — ${form.complainant_address}`}
                                        {form.complainant_postcode &&
                                            `, ${form.complainant_postcode}`}
                                    </Block>
                                )}
                                {(form.contact_phone ||
                                    form.complainant_mobile_phone ||
                                    form.contact_email ||
                                    form.preferred_contact_method) && (
                                    <Block label={gp.contactDetails}>
                                        {form.contact_phone ||
                                            form.complainant_mobile_phone}
                                        {form.contact_email &&
                                            ` · ${form.contact_email}`}
                                        {methodKey && ` · ${gp[methodKey]}`}
                                    </Block>
                                )}
                            </>
                        )}
                    </dl>
                </SummarySection>

                <SummarySection
                    icon={ClipboardList}
                    title="Grievance details"
                    className="md:col-span-2"
                >
                    <dl className="grid gap-x-5 gap-y-3 text-sm md:grid-cols-2">
                        <div className="md:col-span-2">
                            <Block label="Description">
                                <span className="leading-relaxed">
                                    {form.description}
                                </span>
                            </Block>
                        </div>
                        {form.incident_date && (
                            <Row label={gp.whenHappened}>
                                {form.incident_date}
                            </Row>
                        )}
                        {form.people_involved && (
                            <Block label={gp.whoInvolved}>
                                {form.people_involved}
                            </Block>
                        )}
                        {form.requested_resolution && (
                            <div className="md:col-span-2">
                                <Block label={gp.requestedResolution}>
                                    {form.requested_resolution}
                                </Block>
                            </div>
                        )}
                    </dl>
                </SummarySection>

                <SummarySection icon={Link2} title="Previous actions">
                    <dl className="space-y-1 text-sm">
                        <Row label={gp.informalResolutionQuestion}>
                            {yn(form.informal_resolution_attempted)}
                        </Row>
                        {form.informal_resolution_details && (
                            <Block label={gp.informalResolutionDetails}>
                                {form.informal_resolution_details}
                            </Block>
                        )}
                        <Row label={gp.previousGrievanceQuestion}>
                            {yn(form.is_previously_lodged)}
                        </Row>
                        {form.previous_grievance_details && (
                            <Block label={gp.previousGrievanceDetails}>
                                {form.previous_grievance_details}
                            </Block>
                        )}
                        {form.source_grievance_reference && (
                            <Row label="Related grievance reference" mono>
                                {form.source_grievance_reference}
                            </Row>
                        )}
                        <Row label={gp.otherAgencyQuestion}>
                            {yn(form.lodged_with_other_agency)}
                        </Row>
                        {form.other_agency_name && (
                            <Block label={gp.otherAgencyDetails}>
                                {form.other_agency_name}
                            </Block>
                        )}
                    </dl>
                </SummarySection>

                <SummarySection icon={Paperclip} title="Supporting documents">
                    <p className="text-sm font-medium">
                        {validFiles.length} file
                        {validFiles.length === 1 ? '' : 's'} attached
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                        {validFiles.map((p) => (
                            <FilePreview
                                key={p.id}
                                file={p}
                                className="h-14 w-14 rounded-md border object-cover"
                            />
                        ))}
                    </div>
                </SummarySection>
            </div>

            {error && (
                <Alert style={{ borderColor: DANGER }}>
                    <AlertDescription style={{ color: DANGER }}>
                        {error}
                    </AlertDescription>
                </Alert>
            )}

            <div
                className="space-y-4 rounded-md border p-4"
                style={{ borderColor: 'var(--border)' }}
            >
                <div>
                    <p className="mb-1 text-sm font-semibold">
                        {gp.privacyNoticeTitle}
                    </p>
                    <p className="text-xs" style={subtle}>
                        {gp.privacyNotice}
                    </p>
                </div>
                <div>
                    <p className="mb-1 text-sm font-semibold">
                        {gp.whatHappensNextTitle}
                    </p>
                    <p className="text-xs" style={subtle}>
                        {gp.whatHappensNext}
                    </p>
                </div>
            </div>

            <div
                className="rounded-md border p-4"
                style={{ borderColor: 'var(--border)' }}
            >
                <Label className="mb-2 block text-sm font-semibold">
                    {gp.security}
                </Label>
                <p className="mb-3 text-xs" style={subtle}>
                    Please complete this check before submitting. It protects
                    the grievance service from automated abuse.
                </p>
                <CaptchaWidget onToken={onCaptcha} />
            </div>

            <ConsentBox
                id="complainantAcknowledged"
                checked={form.complainant_acknowledged}
                onChange={(checked) => {
                    setField('complainant_acknowledged', checked);
                    setField('ai_duplicate_check_consent', checked);
                }}
            >
                {gp.acknowledgment}
            </ConsentBox>
        </div>
    );
}
