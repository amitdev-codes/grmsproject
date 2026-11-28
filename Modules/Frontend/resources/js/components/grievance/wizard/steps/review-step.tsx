import { Alert, AlertDescription } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import type { ReactNode } from 'react';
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
        <div className="flex justify-between gap-4">
            <dt style={subtle}>{label}</dt>
            <dd
                className={`text-right font-medium ${mono ? 'font-mono text-xs' : ''}`}
            >
                {children}
            </dd>
        </div>
    );
}

function Block({ label, children }: { label: ReactNode; children: ReactNode }) {
    return (
        <div>
            <dt className="mb-1" style={subtle}>
                {label}
            </dt>
            <dd>{children}</dd>
        </div>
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
    const yn = (v: boolean | null) => (v ? gp.yes : gp.no);

    return (
        <div className="space-y-5">
            <div
                className="rounded-md border p-5"
                style={{
                    borderColor: 'var(--border)',
                    background: 'var(--bg-page)',
                }}
            >
                <dl className="space-y-3 text-sm">
                    <Row label={gp.category}>{category?.name}</Row>
                    <Row label={gp.district}>{district?.name}</Row>
                    {regionName && <Row label={gp.region}>{regionName}</Row>}
                    {form.location_description && (
                        <Row label="Location">{form.location_description}</Row>
                    )}
                    {(form.latitude || form.longitude) && (
                        <Block label="Map location">
                            <GisLocationPicker
                                latitude={form.latitude}
                                longitude={form.longitude}
                                onLocationSelect={() => {}}
                                interactive={false}
                                compact
                            />
                        </Block>
                    )}
                    <Separator style={{ background: 'var(--border)' }} />
                    <Block label="Description">
                        <span className="leading-relaxed">
                            {form.description}
                        </span>
                    </Block>
                    {form.incident_date && (
                        <Row label={gp.whenHappened}>{form.incident_date}</Row>
                    )}
                    {form.people_involved && (
                        <Block label={gp.whoInvolved}>
                            {form.people_involved}
                        </Block>
                    )}
                    {form.requested_resolution && (
                        <Block label={gp.requestedResolution}>
                            {form.requested_resolution}
                        </Block>
                    )}
                    <Separator style={{ background: 'var(--border)' }} />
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
                    <Row label={gp.otherAgencyQuestion}>
                        {yn(form.lodged_with_other_agency)}
                    </Row>
                    {form.other_agency_name && (
                        <Block label={gp.otherAgencyDetails}>
                            {form.other_agency_name}
                        </Block>
                    )}
                    <Separator style={{ background: 'var(--border)' }} />
                    <Row label="Files">{validFiles.length} attached</Row>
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
            </div>

            {validFiles.length > 0 && (
                <div className="flex flex-wrap gap-2">
                    {validFiles.map((p) => (
                        <FilePreview
                            key={p.id}
                            file={p}
                            className="h-14 w-14 rounded-md border object-cover"
                        />
                    ))}
                </div>
            )}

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
