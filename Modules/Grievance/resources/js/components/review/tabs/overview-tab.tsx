import {
    ClipboardList,
    FileText,
    ListChecks,
    MapPin,
    MapPinned,
    Link2,
    UserRound,
} from 'lucide-react';
import { Panel } from '@/components/layout/panel';
import { TabsContent } from '@/components/ui/tabs';
import { useTranslation } from '@/hooks/use-translation';
import { useWorkflowForm } from '../../../context/workflow-form-context';
import { SectionHeading } from './section-heading';

export function OverviewTab() {
    const { t } = useTranslation();
    const { grievance } = useWorkflowForm();
    const latitude = Number(grievance.latitude);
    const longitude = Number(grievance.longitude);
    const hasCoordinates =
        grievance.latitude != null &&
        grievance.longitude != null &&
        Number.isFinite(latitude) &&
        Number.isFinite(longitude);

    const yesNo = (value: boolean | null | undefined) =>
        value == null ? null : value ? t('Yes') : t('No');

    return (
        <TabsContent
            value="overview"
            className="mt-3 grid items-stretch gap-3 lg:grid-cols-2"
        >
            <Panel
                title={
                    <SectionHeading icon={ClipboardList}>
                        {t('Original grievance')}
                    </SectionHeading>
                }
                compact
                className="grievance-review-surface-blue h-full min-w-0"
            >
                <section className="space-y-1.5">
                    <SmallHeading icon={FileText}>
                        {t('Original description')}
                    </SmallHeading>
                    <p className="max-h-36 overflow-y-auto rounded-md bg-muted/30 p-2.5 text-sm leading-relaxed whitespace-pre-wrap">
                        {grievance.description || '—'}
                    </p>
                </section>

                <DetailGroup
                    title={t('Complainant')}
                    icon={UserRound}
                    surface="blue"
                >
                    <Detail label={t('Complainant')}>
                        {grievance.is_anonymous
                            ? t('Anonymous')
                            : grievance.complainant_name}
                    </Detail>
                    <Detail label={t('Phone')}>
                        {grievance.complainant_phone ||
                            grievance.complainant_mobile_phone}
                    </Detail>
                    <Detail label={t('Email')}>
                        {grievance.complainant_email}
                    </Detail>
                    <Detail label={t('Preferred contact')}>
                        {grievance.preferred_contact_method}
                    </Detail>
                    <Detail label={t('Postal address')}>
                        {grievance.complainant_address}
                    </Detail>
                    <Detail label={t('Postcode')}>
                        {grievance.complainant_postcode}
                    </Detail>
                </DetailGroup>

                <DetailGroup
                    title={t('Additional intake details')}
                    icon={ListChecks}
                    surface="violet"
                    visible={[
                        grievance.informal_resolution_attempted,
                        grievance.lodged_with_other_agency,
                        grievance.is_previously_lodged,
                        grievance.other_agency_name,
                        grievance.people_involved,
                        grievance.informal_resolution_details,
                        grievance.previous_grievance_details,
                        grievance.requested_resolution,
                        grievance.source_grievance,
                    ].some(
                        (value) =>
                            value !== null &&
                            value !== undefined &&
                            value !== '',
                    )}
                >
                    <Detail
                        hideIfEmpty
                        label={t('Informal resolution attempted')}
                    >
                        {yesNo(grievance.informal_resolution_attempted)}
                    </Detail>
                    <Detail hideIfEmpty label={t('Lodged with another agency')}>
                        {yesNo(grievance.lodged_with_other_agency)}
                    </Detail>
                    <Detail hideIfEmpty label={t('Previously lodged')}>
                        {yesNo(grievance.is_previously_lodged)}
                    </Detail>
                    <Detail hideIfEmpty label={t('Other agency')}>
                        {grievance.other_agency_name}
                    </Detail>
                    <Detail hideIfEmpty label={t('People involved')}>
                        {grievance.people_involved}
                    </Detail>
                    <Detail
                        hideIfEmpty
                        label={t('Informal resolution details')}
                        wide
                    >
                        {grievance.informal_resolution_details}
                    </Detail>
                    <Detail
                        hideIfEmpty
                        label={t('Previous grievance details')}
                        wide
                    >
                        {grievance.previous_grievance_details}
                    </Detail>
                    <Detail hideIfEmpty label={t('Requested resolution')} wide>
                        {grievance.requested_resolution}
                    </Detail>
                    {grievance.source_grievance && (
                        <div className="sm:col-span-2">
                            <SmallHeading icon={Link2}>
                                {t('Related grievance')}
                            </SmallHeading>
                            <div className="mt-2 rounded-md border border-violet-200/70 bg-white/70 p-2.5 text-sm dark:border-violet-900/50 dark:bg-black/10">
                                <p className="font-mono font-semibold">
                                    {grievance.source_grievance.reference_no ??
                                        grievance.source_grievance.tracking_no}
                                </p>
                                <p className="mt-1 line-clamp-3 text-muted-foreground">
                                    {grievance.source_grievance.description}
                                </p>
                            </div>
                        </div>
                    )}
                </DetailGroup>
            </Panel>

            <Panel
                title={
                    <SectionHeading icon={MapPinned}>
                        {t('Incident location and intake')}
                    </SectionHeading>
                }
                compact
                className="grievance-review-surface-green h-full min-w-0"
            >
                <section className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                        <SmallHeading icon={MapPin}>
                            {t('Map snapshot')}
                        </SmallHeading>
                        {hasCoordinates && (
                            <a
                                href={openStreetMapUrl(latitude, longitude)}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                            >
                                <MapPin className="size-3.5" />
                                {t('Open map')}
                            </a>
                        )}
                    </div>

                    {hasCoordinates ? (
                        <iframe
                            title={t('Map showing the incident location')}
                            src={openStreetMapEmbedUrl(latitude, longitude)}
                            className="h-64 w-full rounded-md border bg-muted/20"
                            loading="lazy"
                            referrerPolicy="no-referrer"
                        />
                    ) : (
                        <div className="flex h-64 flex-col items-center justify-center gap-2 rounded-md border border-dashed bg-muted/20 text-center text-sm text-muted-foreground">
                            <MapPinned className="size-7 opacity-60" />
                            <span>{t('No coordinates were provided')}</span>
                        </div>
                    )}
                </section>

                <DetailGroup
                    title={t('Incident details')}
                    icon={MapPinned}
                    surface="green"
                >
                    <Detail hideIfEmpty label={t('Incident date')}>
                        {grievance.incident_date}
                    </Detail>
                    <Detail hideIfEmpty label={t('Channel')}>
                        {grievance.channel?.name}
                    </Detail>
                    <Detail hideIfEmpty label={t('District')}>
                        {grievance.district?.name}
                    </Detail>
                    <Detail hideIfEmpty label={t('Region')}>
                        {grievance.division?.name}
                    </Detail>
                    <Detail hideIfEmpty label={t('Address')} wide>
                        {grievance.location_description}
                    </Detail>
                    <Detail hideIfEmpty label={t('Latitude')}>
                        {hasCoordinates ? latitude.toFixed(6) : null}
                    </Detail>
                    <Detail hideIfEmpty label={t('Longitude')}>
                        {hasCoordinates ? longitude.toFixed(6) : null}
                    </Detail>
                    <Detail label={t('Date received')}>
                        {new Date(grievance.created_at).toLocaleString()}
                    </Detail>
                    <Detail label={t('Reference Number')}>
                        <span className="font-mono">
                            {grievance.reference_no}
                        </span>
                    </Detail>
                    <Detail label={t('Tracking number')}>
                        <span className="font-mono">
                            {grievance.tracking_no}
                        </span>
                    </Detail>
                    <Detail hideIfEmpty label={t('Category')}>
                        {grievance.category?.name_en}
                    </Detail>
                </DetailGroup>
            </Panel>
        </TabsContent>
    );
}

function DetailGroup({
    title,
    icon,
    surface,
    visible = true,
    children,
}: {
    title: string;
    icon: typeof ClipboardList;
    surface: 'blue' | 'green' | 'violet';
    visible?: boolean;
    children: React.ReactNode;
}) {
    if (!visible) return null;
    const surfaceClass = {
        blue: 'border-blue-200/70 bg-blue-50/50 dark:border-blue-900/50 dark:bg-blue-950/15',
        green: 'border-emerald-200/70 bg-emerald-50/50 dark:border-emerald-900/50 dark:bg-emerald-950/15',
        violet: 'border-violet-200/70 bg-violet-50/50 dark:border-violet-900/50 dark:bg-violet-950/15',
    }[surface];
    return (
        <section
            className={`space-y-2 rounded-md border p-2.5 ${surfaceClass}`}
        >
            <SmallHeading icon={icon}>{title}</SmallHeading>
            <dl className="grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2">
                {children}
            </dl>
        </section>
    );
}

function Detail({
    label,
    children,
    wide = false,
    hideIfEmpty = false,
}: {
    label: string;
    children: React.ReactNode;
    wide?: boolean;
    hideIfEmpty?: boolean;
}) {
    const empty =
        children === null || children === undefined || children === '';
    if (hideIfEmpty && empty) return null;
    const value = empty ? '—' : children;

    return (
        <div className={`min-w-0 ${wide ? 'sm:col-span-2' : ''}`}>
            <dt className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
                {label}
            </dt>
            <dd className="text-sm font-medium wrap-break-word whitespace-pre-wrap">
                {value}
            </dd>
        </div>
    );
}

function SmallHeading({
    icon: Icon,
    children,
}: {
    icon: typeof ClipboardList;
    children: React.ReactNode;
}) {
    return (
        <h4 className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-foreground uppercase">
            <Icon className="size-3.5 shrink-0 text-primary" />
            {children}
        </h4>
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

function openStreetMapUrl(latitude: number, longitude: number): string {
    return `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=15/${latitude}/${longitude}`;
}
