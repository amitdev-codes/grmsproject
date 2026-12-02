// components/review/tabs/overview-tab.tsx
import { FormSection } from '@/components/form-fields/form-section';
import { InfoItem } from '@/components/layout/info-item';
import { Panel } from '@/components/layout/panel';
import { TabsContent } from '@/components/ui/tabs';
import { useTranslation } from '@/hooks/use-translation';
import { useWorkflowForm } from '../../../context/workflow-form-context';

export function OverviewTab() {
    const { t } = useTranslation();
    const { grievance } = useWorkflowForm();

    const yesNo = (value: boolean | null | undefined) =>
        value == null ? '' : value ? t('Yes') : t('No');

    return (
        <TabsContent
            value="overview"
            className="mt-3 grid items-start gap-3 lg:grid-cols-2"
        >
            <Panel title={t('Original grievance')} compact>
                <FormSection
                    title={t('Original description')}
                    columns={false}
                    compact
                >
                    <p className="max-h-40 overflow-y-auto text-sm leading-relaxed whitespace-pre-wrap">
                        {grievance.description}
                    </p>
                </FormSection>

                <FormSection title={t('Complainant')} compact>
                    <dl className="contents">
                        <InfoItem label={t('Complainant')}>
                            {grievance.is_anonymous
                                ? t('Anonymous')
                                : grievance.complainant_name}
                        </InfoItem>
                        <InfoItem label={t('Phone')}>
                            {grievance.complainant_phone}
                        </InfoItem>
                        <InfoItem label={t('Email')}>
                            {grievance.complainant_email}
                        </InfoItem>
                        <InfoItem label={t('Preferred contact')}>
                            {grievance.preferred_contact_method}
                        </InfoItem>
                        <InfoItem label={t('Postal address')}>
                            {grievance.complainant_address}
                        </InfoItem>
                        <InfoItem label={t('Postcode')}>
                            {grievance.complainant_postcode}
                        </InfoItem>
                    </dl>
                </FormSection>

                <FormSection title={t('Incident')} compact>
                    <dl className="contents">
                        <InfoItem label={t('Incident date')}>
                            {grievance.incident_date}
                        </InfoItem>
                        <InfoItem label={t('Channel')}>
                            {grievance.channel?.name}
                        </InfoItem>
                        <InfoItem label={t('District')}>
                            {grievance.district?.name}
                        </InfoItem>
                        <InfoItem label={t('Region')}>
                            {grievance.division?.name}
                        </InfoItem>
                        <InfoItem label={t('Address')}>
                            {grievance.location_description}
                        </InfoItem>
                        <InfoItem label={t('Latitude')}>
                            {grievance.latitude != null
                                ? String(grievance.latitude)
                                : ''}
                        </InfoItem>
                        <InfoItem label={t('Longitude')}>
                            {grievance.longitude != null
                                ? String(grievance.longitude)
                                : ''}
                        </InfoItem>
                        <InfoItem label={t('Received')}>
                            {new Date(grievance.created_at).toLocaleString()}
                        </InfoItem>
                    </dl>
                </FormSection>
            </Panel>

            {grievance.latitude != null &&
                grievance.longitude != null &&
                Number.isFinite(Number(grievance.latitude)) &&
                Number.isFinite(Number(grievance.longitude)) && (
                    <Panel title={t('Incident location snapshot')} compact>
                        <iframe
                            title={t('Map showing the incident location')}
                            src={openStreetMapEmbedUrl(
                                Number(grievance.latitude),
                                Number(grievance.longitude),
                            )}
                            className="h-48 w-full rounded-md border"
                            loading="lazy"
                            referrerPolicy="no-referrer"
                        />
                        <p className="mt-2 text-xs text-muted-foreground">
                            {grievance.latitude}, {grievance.longitude}
                        </p>
                    </Panel>
                )}

            <Panel title={t('Grievance intake details')} compact>
                <dl className="grid gap-2.5 sm:grid-cols-2">
                    <InfoItem label={t('Reference Number')}>
                        <span className="font-mono">
                            {grievance.reference_no || '—'}
                        </span>
                    </InfoItem>
                    <InfoItem label={t('Category')}>
                        {grievance.category?.name_en}
                    </InfoItem>
                    <InfoItem label={t('Lodged via')}>
                        {grievance.channel?.name}
                    </InfoItem>
                    <InfoItem label={t('Date received')}>
                        {new Date(grievance.created_at).toLocaleDateString()}
                    </InfoItem>
                    <InfoItem label={t('Informal resolution attempted')}>
                        {yesNo(grievance.informal_resolution_attempted)}
                    </InfoItem>
                    <InfoItem label={t('Informal resolution details')}>
                        {grievance.informal_resolution_details}
                    </InfoItem>
                    <InfoItem label={t('Previous grievance details')}>
                        {grievance.previous_grievance_details}
                    </InfoItem>
                    <InfoItem label={t('Lodged with another agency')}>
                        {yesNo(grievance.lodged_with_other_agency)}
                    </InfoItem>
                    <InfoItem label={t('Other agency')}>
                        {grievance.other_agency_name}
                    </InfoItem>
                    <InfoItem label={t('People involved')}>
                        {grievance.people_involved}
                    </InfoItem>
                    <InfoItem label={t('Requested resolution')} wide>
                        {grievance.requested_resolution}
                    </InfoItem>
                </dl>
            </Panel>
        </TabsContent>
    );
}

function openStreetMapEmbedUrl(latitude: number, longitude: number): string {
    const offset = 0.008;
    const bounds = [
        longitude - offset,
        latitude - offset,
        longitude + offset,
        latitude + offset,
    ].join(',');

    return `https://www.openstreetmap.org/export/embed.html?bbox=${bounds}&layer=mapnik&marker=${latitude}%2C${longitude}`;
}
