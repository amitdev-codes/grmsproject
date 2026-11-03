import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { DatePicker } from '@/components/ui/date-picker';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { usePage } from '@inertiajs/react';
import {
    FileText,
    ClipboardCheck,
    UserCheck,
    CheckCircle2,
    Search,
    Send,
    ArrowRight,
    ArrowLeft,
    MapPin,
    Copy,
    Loader2,
    ShieldAlert,
    XCircle,
    Clock,
    ShieldCheck,
    EyeOff,
    Phone,
    Mail,
    RefreshCw,
    ImagePlus,
    X,
    UploadCloud,
    AlertTriangle,
    Mic,
    MicOff,
} from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSpeechToText } from '../hooks/use-speech-to-text';
import { PageShell, NavBar, Footer, useI18n } from './site-shared';
type GrievanceStatus =
    | 'submitted'
    | 'acknowledged'
    | 'allocated_division'
    | 'allocated_section'
    | 'reallocation_required'
    | 'assigned_officer'
    | 'assigned'
    | 'in_progress'
    | 'escalated'
    | 'resolved'
    | 'closed'
    | 'rejected'
    | 'reopened';

type Priority = 'low' | 'normal' | 'high';

declare global {
    interface Window {
        turnstile?: {
            render: (
                container: HTMLElement,
                options: {
                    sitekey: string;
                    callback: (token: string) => void;
                    'expired-callback': () => void;
                    'error-callback': () => void;
                },
            ) => string;
            remove: (widgetId: string) => void;
        };
    }
}

interface ApiCategory {
    id: number;
    name: string;
    name_st: string;
    slug: string;
    icon: string | null;
    is_sensitive: boolean;
    form_fields?: { key: string; label: string; placeholder?: string }[];
}

interface ApiDistrict {
    id: number;
    name: string;
}

interface StatusHistoryEntry {
    id: number;
    from_status: GrievanceStatus | null;
    to_status: GrievanceStatus;
    note: string | null;
    changed_at: string; // ISO
}

interface GrievanceMessageT {
    id: number;
    sender: 'citizen' | 'officer';
    body: string;
    created_at: string; // ISO
}

interface EscalationT {
    id: number;
    level: string; // e.g. "Zonal Officer" | "Regional Head" | "Director"
    reason: string;
    escalated_at: string; // ISO
}

interface ResolutionT {
    id: number;
    summary: string;
    resolved_at: string; // ISO
}

interface AttachmentT {
    id: number;
    url: string;
    original_filename: string;
}

interface TrackedGrievance {
    tracking_number: string;
    reference_number: string | null;
    tracking_contact?: string;
    status: GrievanceStatus;
    priority: Priority;
    category_name: string;
    division_name: string | null;
    section_name: string | null;
    description: string;
    location_description: string | null;
    sla_due_at: string | null;
    satisfaction_rating: number | null;
    complainant_satisfaction: 'satisfied' | 'not_satisfied' | null;
    complainant_satisfaction_at: string | null;
    history: StatusHistoryEntry[];
    messages: GrievanceMessageT[];
    escalation: EscalationT | null;
    resolution: ResolutionT | null;
    attachments: AttachmentT[];
}

// ---------------------------------------------------------------------------
// Attachment (dropzone) rules — keep in sync with config/grievances.php and
// StoreGrievanceRequest on the backend.
// ---------------------------------------------------------------------------

const MAX_ATTACHMENTS = 5;
const MAX_ATTACHMENT_MB = 8;
const ACCEPTED_MIME_TYPES = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/heic',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'audio/mpeg',
    'audio/wav',
    'audio/x-m4a',
    'video/mp4',
    'video/quicktime',
    'video/x-msvideo',
];

interface PendingFile {
    id: string;
    file: File;
    previewUrl: string;
    error: string | null;
}

interface SpeechToTextSettings {
    enabled: boolean;
    provider: string;
    language: string;
}

interface FileGrievancePageProps {
    speechToText?: SpeechToTextSettings;
    aiCategorySuggestionEnabled?: boolean;
}

const WARNING = '#B8860B';
const DANGER = '#B3261E';

interface StatusVisual {
    color: string;
    bg: string;
    description: string;
    icon: typeof FileText;
}

const STATUS_VISUALS: Record<GrievanceStatus, StatusVisual> = {
    submitted: {
        color: 'var(--text-secondary)',
        bg: 'var(--bg-raised)',
        description: 'Received and waiting to be reviewed.',
        icon: FileText,
    },
    acknowledged: {
        color: 'var(--accent-dark)',
        bg: 'var(--bg-raised)',
        description: 'A district officer has reviewed your case.',
        icon: ClipboardCheck,
    },
    allocated_division: {
        color: 'var(--accent-dark)',
        bg: 'var(--bg-raised)',
        description: 'Sent to the responsible division.',
        icon: UserCheck,
    },
    allocated_section: {
        color: 'var(--accent-dark)',
        bg: 'var(--bg-raised)',
        description: 'Sent to the responsible section.',
        icon: UserCheck,
    },
    reallocation_required: {
        color: WARNING,
        bg: 'rgba(184,134,11,0.08)',
        description: 'The case is being reassigned to the appropriate office.',
        icon: RefreshCw,
    },
    assigned_officer: {
        color: 'var(--accent-dark)',
        bg: 'var(--bg-raised)',
        description: 'An investigating officer has been assigned.',
        icon: UserCheck,
    },
    assigned: {
        color: 'var(--accent-dark)',
        bg: 'var(--bg-raised)',
        description: 'Assigned to the responsible office.',
        icon: UserCheck,
    },
    in_progress: {
        color: 'var(--accent-dark)',
        bg: 'var(--bg-raised)',
        description: 'Work on your case is underway.',
        icon: Clock,
    },
    escalated: {
        color: DANGER,
        bg: 'rgba(179,38,30,0.08)',
        description: 'Raised to a higher office for action.',
        icon: ShieldAlert,
    },
    resolved: {
        color: 'var(--resolved)',
        bg: 'var(--resolved-bg)',
        description: 'An outcome has been recorded for your case.',
        icon: CheckCircle2,
    },
    closed: {
        color: 'var(--resolved)',
        bg: 'var(--resolved-bg)',
        description: 'This case is closed.',
        icon: CheckCircle2,
    },
    rejected: {
        color: DANGER,
        bg: 'rgba(179,38,30,0.08)',
        description: 'This case could not be actioned. See the note below.',
        icon: XCircle,
    },
    reopened: {
        color: WARNING,
        bg: 'rgba(184,134,11,0.08)',
        description: 'This case has been reopened for further action.',
        icon: RefreshCw,
    },
};
const STATUS_LABELS: Record<GrievanceStatus, string> = {
    submitted: 'Submitted',
    acknowledged: 'Acknowledged',
    allocated_division: 'Allocated to division',
    allocated_section: 'Allocated to section',
    reallocation_required: 'Reallocation required',
    assigned_officer: 'Assigned to officer',
    assigned: 'Assigned',
    in_progress: 'In progress',
    escalated: 'Escalated',
    resolved: 'Resolved',
    closed: 'Closed',
    rejected: 'Rejected',
    reopened: 'Reopened',
};
const STATUS_ORDER: GrievanceStatus[] = [
    'submitted',
    'acknowledged',
    'allocated_division',
    'allocated_section',
    'assigned_officer',
    'assigned',
    'in_progress',
    'resolved',
    'closed',
];

type StatusMetaMap = Record<GrievanceStatus, StatusVisual & { label: string }>;

const STATUS_META: StatusMetaMap = (
    Object.keys(STATUS_VISUALS) as GrievanceStatus[]
).reduce((acc, status) => {
    acc[status] = { ...STATUS_VISUALS[status], label: STATUS_LABELS[status] };

    return acc;
}, {} as StatusMetaMap);

// ---------------------------------------------------------------------------
// Reference-data API layer — categories, districts, divisions and status
// labels/order all come from the backend so this file never hardcodes them.
// ---------------------------------------------------------------------------

async function fetchCategories(): Promise<ApiCategory[]> {
    const res = await fetch('/api/v1/grievance-categories');

    if (!res.ok) {
        throw new Error('Failed to load categories');
    }

    const json = await res.json();

    return json.data ?? json;
}

async function fetchDistricts(): Promise<ApiDistrict[]> {
    const res = await fetch('/api/v1/districts');

    if (!res.ok) {
        throw new Error('Failed to load districts');
    }

    const json = await res.json();

    return json.data ?? json;
}

// ---------------------------------------------------------------------------
// GrievanceMetaProvider — fetches categories/districts once (the two real
// database tables) and shares them, so no component re-declares or
// re-fetches this data. Status labels/order come from the STATUS_META
// constant above, not a fetch — see the note on STATUS_LABELS. Divisions are
// fetched together so district assignment is the only location input.
// ---------------------------------------------------------------------------

interface GrievanceMetaContextValue {
    categories: ApiCategory[];
    districts: ApiDistrict[];
    statusMeta: StatusMetaMap;
    statusOrder: GrievanceStatus[];
    loading: boolean;
    error: string | null;
}

const GrievanceMetaContext =
    React.createContext<GrievanceMetaContextValue | null>(null);

function useGrievanceMeta(): GrievanceMetaContextValue {
    const ctx = React.useContext(GrievanceMetaContext);

    if (!ctx) {
        throw new Error(
            'useGrievanceMeta must be used within GrievanceMetaProvider',
        );
    }

    return ctx;
}

function GrievanceMetaProvider({ children }: { children: React.ReactNode }) {
    const [categories, setCategories] = useState<ApiCategory[]>([]);
    const [districts, setDistricts] = useState<ApiDistrict[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;

        (async () => {
            try {
                const [cats, dists] = await Promise.all([
                    fetchCategories(),
                    fetchDistricts(),
                ]);

                if (cancelled) {
                    return;
                }

                setCategories(cats);
                setDistricts(dists);
            } catch {
                if (!cancelled) {
                    setError(
                        "We couldn't load the form options. Please refresh the page.",
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        })();

        return () => {
            cancelled = true;
        };
    }, []);

    const value = useMemo(
        () => ({
            categories,
            districts,
            statusMeta: STATUS_META,
            statusOrder: STATUS_ORDER,
            loading,
            error,
        }),
        [categories, districts, loading, error],
    );

    return (
        <GrievanceMetaContext.Provider value={value}>
            {children}
        </GrievanceMetaContext.Provider>
    );
}

interface SubmitFields {
    category_id: number | null;
    district_id: number | null;
    description: string;
    location_description: string;
    incident_date: string;
    people_involved: string;
    requested_resolution: string;
    latitude?: string | null;
    longitude?: string | null;
    metadata: Record<string, string>;
    is_anonymous: boolean;
    contact_phone: string;
    contact_email: string;
    complainant_title: string;
    complainant_first_name: string;
    complainant_surname: string;
    complainant_address: string;
    complainant_postcode: string;
    complainant_mobile_phone: string;
    preferred_contact_method: string;
    informal_resolution_attempted: boolean | null;
    informal_resolution_details: string;
    is_previously_lodged: boolean | null;
    previous_grievance_details: string;
    lodged_with_other_agency: boolean | null;
    other_agency_name: string;
    source_grievance_reference: string;
    complainant_acknowledged: boolean;
    complainant_signature_name: string;
    complainant_signature_date: string;
}

function buildSubmitFormData(
    fields: SubmitFields,
    files: File[],
    captchaToken: string,
): FormData {
    const form = new FormData();

    if (fields.category_id !== null) {
        form.append('category_id', String(fields.category_id));
    }

    if (fields.district_id) {
        form.append('district_id', String(fields.district_id));
    }

    form.append('description', fields.description);
    form.append('complainant_acknowledged', fields.complainant_acknowledged ? '1' : '0');
    form.append('complainant_signature_name', fields.complainant_signature_name);
    form.append('complainant_signature_date', fields.complainant_signature_date);

    if (fields.incident_date) {
        form.append('incident_date', fields.incident_date);
    }

    if (fields.people_involved) {
        form.append('people_involved', fields.people_involved);
    }

    if (fields.requested_resolution) {
        form.append('requested_resolution', fields.requested_resolution);
    }

    if (fields.location_description) {
        form.append('location_description', fields.location_description);
    }

    if (fields.latitude) {
        form.append('latitude', fields.latitude);
    }

    if (fields.longitude) {
        form.append('longitude', fields.longitude);
    }

    form.append('is_anonymous', fields.is_anonymous ? '1' : '0');

    if (fields.informal_resolution_attempted !== null) {
        form.append(
            'informal_resolution_attempted',
            fields.informal_resolution_attempted ? '1' : '0',
        );
    }

    if (fields.informal_resolution_details) {
        form.append(
            'informal_resolution_details',
            fields.informal_resolution_details,
        );
    }

    if (fields.is_previously_lodged !== null) {
        form.append(
            'is_previously_lodged',
            fields.is_previously_lodged ? '1' : '0',
        );
    }

    if (fields.previous_grievance_details) {
        form.append(
            'previous_grievance_details',
            fields.previous_grievance_details,
        );
    }

    if (fields.lodged_with_other_agency !== null) {
        form.append(
            'lodged_with_other_agency',
            fields.lodged_with_other_agency ? '1' : '0',
        );
    }

    if (fields.other_agency_name) {
        form.append('other_agency_name', fields.other_agency_name);
    }

    if (fields.source_grievance_reference) {
        form.append(
            'source_grievance_reference',
            fields.source_grievance_reference.toUpperCase(),
        );
    }

    if (!fields.is_anonymous) {
        const personalDetails: [string, string][] = [
            ['complainant_title', fields.complainant_title],
            ['complainant_first_name', fields.complainant_first_name],
            ['complainant_surname', fields.complainant_surname],
            ['complainant_address', fields.complainant_address],
            ['complainant_postcode', fields.complainant_postcode],
            ['complainant_mobile_phone', fields.complainant_mobile_phone],
            ['preferred_contact_method', fields.preferred_contact_method],
        ];
        personalDetails.forEach(([key, value]) => {
            if (value) {
                form.append(key, value);
            }
        });

        const name = [
            fields.complainant_first_name,
            fields.complainant_surname,
        ]
            .filter(Boolean)
            .join(' ');

        if (name) {
            form.append('contact_name', name);
        }

        if (fields.contact_phone) {
            form.append('contact_phone', fields.contact_phone);
        }

        if (fields.contact_email) {
            form.append('contact_email', fields.contact_email);
        }
    }

    form.append('submitted_via', 'web');
    Object.entries(fields.metadata).forEach(([key, value]) => {
        if (value) {
            form.append(`metadata[${key}]`, value);
        }
    });
    files.forEach((file) => form.append('attachments[]', file));
    form.append('captcha_token', captchaToken);

    return form;
}

function getCsrfToken(): string {
    const match = document.cookie.match(/XSRF-TOKEN=([^;]+)/);

    return match ? decodeURIComponent(match[1]) : '';
}

async function submitGrievance(
    fields: SubmitFields,
    files: File[],
    captchaToken: string,
): Promise<{ tracking_number: string; reference_number: string | null; sla_due_at: string }> {
    const res = await fetch('/grievances/add', {
        method: 'POST',
        headers: {
            'X-XSRF-TOKEN': getCsrfToken(),
            Accept: 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
        },
        body: buildSubmitFormData(fields, files, captchaToken),
    });

    if (!res.ok) {
        const body = (await res.json().catch(() => null)) as {
            message?: string;
            errors?: Record<string, string[]>;
        } | null;
        const validationMessages = Object.values(body?.errors ?? {}).flat();
        const message = validationMessages.length
            ? validationMessages.join(' ')
            : body?.message;

        throw new Error(
            message ?? `Grievance submission failed with status ${res.status}.`,
        );
    }

    const json = await res.json();
    const data = json.data ?? json;

    return {
        tracking_number: data.tracking_number,
        reference_number: data.reference_number,
        sla_due_at: data.sla_due_at,
    };
}

function CaptchaWidget({ onToken }: { onToken: (token: string) => void }) {
    const [question, setQuestion] = useState('Loading verification...');
    const [provider, setProvider] = useState<'local' | 'cloudflare_turnstile'>(
        'local',
    );
    const [siteKey, setSiteKey] = useState('');
    const container = useRef<HTMLDivElement>(null);

    useEffect(() => {
        fetch('/grievances/captcha')
            .then((response) => response.json())
            .then(
                (data: {
                    provider?: 'local' | 'cloudflare_turnstile';
                    site_key?: string;
                    question?: string;
                }) => {
                    if (
                        data.provider === 'cloudflare_turnstile' &&
                        data.site_key
                    ) {
                        setProvider('cloudflare_turnstile');
                        setSiteKey(data.site_key);
                    } else {
                        setQuestion(
                            data.question ?? 'Unable to load verification',
                        );
                    }
                },
            )
            .catch(() => setQuestion('Unable to load verification'));
    }, []);

    useEffect(() => {
        if (
            provider !== 'cloudflare_turnstile' ||
            !siteKey ||
            !container.current
        ) {
            return;
        }

        let widgetId: string | undefined;
        const render = () => {
            if (!window.turnstile || !container.current || widgetId) {
                return;
            }

            widgetId = window.turnstile.render(container.current, {
                sitekey: siteKey,
                callback: onToken,
                'expired-callback': () => onToken(''),
                'error-callback': () => onToken(''),
            });
        };
        const removeWidget = () => {
            if (widgetId) {
                window.turnstile?.remove(widgetId);
            }
        };

        if (window.turnstile) {
            render();
        } else {
            const script =
                document.querySelector<HTMLScriptElement>(
                    'script[src^="https://challenges.cloudflare.com/turnstile/v0/api.js"]',
                ) ?? document.createElement('script');

            if (!script.src) {
                script.src =
                    'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
                script.async = true;
                script.defer = true;
                document.head.appendChild(script);
            }

            script.addEventListener('load', render);

            return () => {
                script.removeEventListener('load', render);
                removeWidget();
            };
        }

        return removeWidget;
    }, [onToken, provider, siteKey]);

    if (provider === 'cloudflare_turnstile') {
        return (
            <div
                ref={container}
                aria-label="Cloudflare security verification"
            />
        );
    }

    return (
        <div className="flex items-center gap-3">
            <Label htmlFor="captcha-answer" className="text-sm">
                {question}
            </Label>
            <Input
                id="captcha-answer"
                inputMode="numeric"
                autoComplete="off"
                className="w-24"
                onChange={(event) => onToken(event.target.value)}
                aria-label="Security verification answer"
            />
        </div>
    );
}

async function trackGrievance(
    reference: string,
    contact: string,
): Promise<TrackedGrievance | null> {
    const query = new URLSearchParams({
        ref: reference.trim(),
        contact: contact.trim(),
    });
    const res = await fetch(`/api/v1/grievances/track?${query}`, {
        headers: { Accept: 'application/json' },
    });

    if (!res.ok) {
        const result = await res.json().catch(() => null);

        throw new Error(result?.message ?? 'No grievance matched those details.');
    }

    const result = await res.json();

    return result.data ?? result;
}

async function sendCitizenMessage(
    trackingNumber: string,
    body: string,
    contact: string,
): Promise<GrievanceMessageT> {
    try {
        const res = await fetch(`/grievances/${encodeURIComponent(trackingNumber)}/messages`, {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ body, contact }),
        });

        if (!res.ok) {
            throw new Error('Request failed');
        }

        return await res.json();
    } catch {
        return {
            id: Date.now(),
            sender: 'citizen',
            body,
            created_at: new Date().toISOString(),
        };
    }
}

async function submitSatisfaction(
    trackingNumber: string,
    satisfied: boolean,
    contact: string,
): Promise<{ satisfaction: 'satisfied' | 'not_satisfied'; recorded_at: string }> {
    const response = await fetch(
        `/api/v1/grievances/${encodeURIComponent(trackingNumber)}/satisfaction`,
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ satisfied, contact }),
        },
    );
    const result = (await response.json()) as {
        satisfaction?: 'satisfied' | 'not_satisfied';
        recorded_at?: string;
        message?: string;
    };

    if (!response.ok) {
        throw new Error(result.message ?? 'Unable to record your response.');
    }

    if (!result.satisfaction || !result.recorded_at) {
        throw new Error('The response was not recorded. Please try again.');
    }

    return {
        satisfaction: result.satisfaction,
        recorded_at: result.recorded_at,
    };
}

// ---------------------------------------------------------------------------
// Small shared pieces
// ---------------------------------------------------------------------------

function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString('en-LS', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}

function formatDateTime(iso: string) {
    return new Date(iso).toLocaleString('en-LS', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
    });
}

function StatusBadge({ status }: { status: GrievanceStatus }) {
    const { statusMeta } = useGrievanceMeta();
    const meta = statusMeta[status];
    const Icon = meta.icon;

    return (
        <Badge
            variant="outline"
            className="gap-1.5 font-mono text-xs"
            style={{
                borderColor: meta.color,
                color: meta.color,
                background: meta.bg,
            }}
        >
            <Icon className="h-3 w-3" />
            {meta.label}
        </Badge>
    );
}

function PriorityBadge({ priority }: { priority: Priority }) {
    const label =
        priority === 'high'
            ? 'High priority'
            : priority === 'low'
              ? 'Low priority'
              : 'Normal priority';
    const color = priority === 'high' ? DANGER : 'var(--text-secondary)';

    return (
        <Badge
            variant="outline"
            className="font-mono text-xs"
            style={{ borderColor: color, color }}
        >
            {label}
        </Badge>
    );
}

function SectionHeader({
    eyebrow,
    title,
    sub,
}: {
    eyebrow: string;
    title: string;
    sub: string;
}) {
    return (
        <div className="mb-8 text-center">
            <Badge
                variant="outline"
                className="mb-4 font-mono text-xs"
                style={{
                    borderColor: 'var(--accent)',
                    color: 'var(--accent-dark)',
                    background: 'var(--bg-raised)',
                }}
            >
                {eyebrow}
            </Badge>
            <h1 className="mb-2 font-display text-3xl font-semibold md:text-4xl">
                {title}
            </h1>
            <p
                className="mx-auto max-w-lg text-sm"
                style={{ color: 'var(--text-secondary)' }}
            >
                {sub}
            </p>
        </div>
    );
}

function MetaLoadingState() {
    return (
        <div className="flex flex-col items-center justify-center gap-3 py-20 text-center">
            <Loader2
                className="h-6 w-6 animate-spin"
                style={{ color: 'var(--text-secondary)' }}
            />
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                Loading form options...
            </p>
        </div>
    );
}

function MetaErrorState({ message }: { message: string }) {
    return (
        <Alert
            style={{ borderColor: DANGER, background: 'rgba(179,38,30,0.06)' }}
        >
            <AlertTriangle className="h-4 w-4" style={{ color: DANGER }} />
            <AlertDescription style={{ color: DANGER }}>
                {message}
            </AlertDescription>
        </Alert>
    );
}

// ---------------------------------------------------------------------------
// Filing wizard
// ---------------------------------------------------------------------------

function StepIndicator({ step }: { step: number }) {
    const { t } = useI18n();

    // Fallback for missing grievancePage translations (defensive)
    const gp = t.grievancePage ?? {
        steps: [
            'Category',
            'Details',
            'Prior actions',
            'Attachments',
            'Contact',
            'Review',
        ],
    };
    const stepLabels = gp.steps;

    return (
        <div className="mb-8 flex items-center">
            {stepLabels.map((label, i) => {
                const n = i + 1;
                const active = n <= step;
                const isLast = i === stepLabels.length - 1;

                return (
                    <React.Fragment key={label}>
                        <div className="flex flex-col items-center gap-1.5">
                            <div
                                className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition-colors duration-300"
                                style={{
                                    background: active
                                        ? 'var(--accent)'
                                        : 'transparent',
                                    border: `1.5px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
                                    color: active
                                        ? '#FFFFFF'
                                        : 'var(--text-secondary)',
                                }}
                            >
                                {n < step ? (
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                ) : (
                                    n
                                )}
                            </div>
                            <span
                                className="hidden text-[11px] sm:block"
                                style={{
                                    color: active
                                        ? 'var(--text-primary)'
                                        : 'var(--text-secondary)',
                                }}
                            >
                                {label}
                            </span>
                        </div>
                        {!isLast && (
                            <div
                                className="mx-2 h-px flex-1 transition-colors duration-300"
                                style={{
                                    background:
                                        n < step
                                            ? 'var(--accent)'
                                            : 'var(--border)',
                                }}
                            />
                        )}
                    </React.Fragment>
                );
            })}
        </div>
    );
}

function AttachmentsStep({
    files,
    onAdd,
    onRemove,
}: {
    files: PendingFile[];
    onAdd: (list: FileList | null) => void;
    onRemove: (id: string) => void;
}) {
    const { t } = useI18n();

    // Fallback for missing grievancePage translations (defensive)
    const gp = t.grievancePage ?? {
        attachments: 'Add supporting files (optional)',
    };
    const inputRef = useRef<HTMLInputElement>(null);
    const [dragOver, setDragOver] = useState(false);

    return (
        <div className="space-y-4">
            <div>
                <Label className="mb-1 block text-sm font-semibold">
                    {gp.attachments}
                </Label>
                <p
                    className="mb-3 text-xs"
                    style={{ color: 'var(--text-secondary)' }}
                >
                    Supporting files help the responsible office act faster. Up
                    to {MAX_ATTACHMENTS} files, including images, audio, video,
                    PDF, DOCX and XLSX, {MAX_ATTACHMENT_MB}MB each.
                </p>
                <div
                    role="button"
                    tabIndex={0}
                    onClick={() => inputRef.current?.click()}
                    onKeyDown={(e) =>
                        e.key === 'Enter' && inputRef.current?.click()
                    }
                    onDragOver={(e) => {
                        e.preventDefault();
                        setDragOver(true);
                    }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={(e) => {
                        e.preventDefault();
                        setDragOver(false);
                        onAdd(e.dataTransfer.files);
                    }}
                    className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed px-6 py-10 text-center transition-colors"
                    style={{
                        borderColor: dragOver
                            ? 'var(--accent)'
                            : 'var(--border)',
                        background: dragOver
                            ? 'var(--bg-page)'
                            : 'var(--bg-raised)',
                    }}
                >
                    <UploadCloud
                        className="h-6 w-6"
                        style={{ color: 'var(--text-secondary)' }}
                    />
                    <p className="text-sm font-medium">
                        Drag files here, or click to browse
                    </p>
                    <p
                        className="text-xs"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        {files.length}/{MAX_ATTACHMENTS} added
                    </p>
                    <input
                        ref={inputRef}
                        type="file"
                        multiple
                        accept={ACCEPTED_MIME_TYPES.join(',')}
                        className="hidden"
                        onChange={(e) => {
                            onAdd(e.target.files);
                            e.target.value = '';
                        }}
                    />
                </div>
            </div>

            {files.length > 0 && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {files.map((f) => (
                        <div
                            key={f.id}
                            className="group relative overflow-hidden rounded-md border"
                            style={{
                                borderColor: f.error ? DANGER : 'var(--border)',
                            }}
                        >
                            <img
                                src={f.previewUrl}
                                alt={f.file.name}
                                className="h-24 w-full object-cover"
                            />
                            <button
                                type="button"
                                aria-label={`Remove ${f.file.name}`}
                                onClick={() => onRemove(f.id)}
                                className="absolute top-1 right-1 rounded-full p-1"
                                style={{ background: 'rgba(20,33,61,0.75)' }}
                            >
                                <X className="h-3 w-3 text-white" />
                            </button>
                            {f.error ? (
                                <p
                                    className="truncate p-1.5 text-[10px]"
                                    style={{ color: DANGER }}
                                >
                                    {f.error}
                                </p>
                            ) : (
                                <p
                                    className="truncate p-1.5 text-[10px]"
                                    style={{
                                        color: 'var(--text-secondary)',
                                        background: 'var(--bg-raised)',
                                    }}
                                >
                                    {f.file.name}
                                </p>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

function GisLocationPicker({
    latitude,
    longitude,
    onLocationSelect,
}: {
    latitude: string;
    longitude: string;
    onLocationSelect: (lat: string, lng: string) => void;
}) {
    const mapContainerRef = useRef<HTMLDivElement>(null);
    const mapInstanceRef = useRef<any>(null);
    const markerRef = useRef<any>(null);
    const [isLoaded, setIsLoaded] = useState<boolean>(
        () => typeof window !== 'undefined' && Boolean((window as any).L),
    );

    useEffect(() => {
        if (typeof window === 'undefined') {
            return;
        }

        if ((window as any).L) {
            Promise.resolve().then(() => setIsLoaded(true));

            return;
        }

        const cssId = 'leaflet-css';

        if (!document.getElementById(cssId)) {
            const link = document.createElement('link');
            link.id = cssId;
            link.rel = 'stylesheet';
            link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
            document.head.appendChild(link);
        }

        const scriptId = 'leaflet-js';

        if (!document.getElementById(scriptId)) {
            const script = document.createElement('script');
            script.id = scriptId;
            script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
            script.onload = () => setIsLoaded(true);
            document.body.appendChild(script);
        } else {
            const interval = setInterval(() => {
                if ((window as any).L) {
                    setIsLoaded(true);
                    clearInterval(interval);
                }
            }, 100);

            return () => clearInterval(interval);
        }
    }, []);

    useEffect(() => {
        if (!isLoaded || !mapContainerRef.current) {
            return;
        }

        const L = (window as any).L;

        if (!L) {
            return;
        }

        const hasCoords = Boolean(
            latitude &&
            longitude &&
            !isNaN(Number(latitude)) &&
            !isNaN(Number(longitude)),
        );
        const initLat = hasCoords ? Number(latitude) : -29.61;
        const initLng = hasCoords ? Number(longitude) : 28.23;
        const initZoom = hasCoords ? 14 : 8;

        if (!mapInstanceRef.current) {
            const map = L.map(mapContainerRef.current).setView(
                [initLat, initLng],
                initZoom,
            );

            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; OpenStreetMap contributors',
                maxZoom: 19,
            }).addTo(map);

            map.on('click', (e: any) => {
                const { lat, lng } = e.latlng;
                onLocationSelect(lat.toFixed(6), lng.toFixed(6));
            });

            mapInstanceRef.current = map;
        } else {
            mapInstanceRef.current.invalidateSize();
        }

        const map = mapInstanceRef.current;

        const customIcon = L.divIcon({
            className: 'custom-leaflet-marker',
            html: `<div style="background-color: #B3261E; width: 24px; height: 24px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); border: 2px solid #ffffff; box-shadow: 0 2px 5px rgba(0,0,0,0.4); margin-left: -12px; margin-top: -24px;"></div>`,
            iconSize: [24, 24],
            iconAnchor: [12, 24],
        });

        if (hasCoords) {
            const latNum = Number(latitude);
            const lngNum = Number(longitude);

            if (markerRef.current) {
                markerRef.current.setLatLng([latNum, lngNum]);
            } else {
                markerRef.current = L.marker([latNum, lngNum], {
                    icon: customIcon,
                }).addTo(map);
            }

            map.setView([latNum, lngNum], Math.max(map.getZoom(), 13));
        } else if (markerRef.current) {
            map.removeLayer(markerRef.current);
            markerRef.current = null;
        }
    }, [isLoaded, latitude, longitude, onLocationSelect]);

    return (
        <div
            className="relative overflow-hidden rounded-md border"
            style={{ borderColor: 'var(--border)' }}
        >
            <div
                ref={mapContainerRef}
                className="h-64 w-full bg-slate-100 dark:bg-slate-800"
            />
            {!isLoaded && (
                <div className="absolute inset-0 flex items-center justify-center bg-background/80 text-xs text-muted-foreground">
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading
                    Interactive GIS Map...
                </div>
            )}
            <div className="border-t border-border bg-background/90 p-2 text-center text-[11px] text-muted-foreground">
                {latitude && longitude
                    ? `Selected Location: Lat ${latitude}, Lng ${longitude} (Click map to adjust)`
                    : 'Click anywhere on map to select location coordinates'}
            </div>
        </div>
    );
}

function FileGrievanceWizard({
    onFiled,
}: {
    onFiled: (ref: string, contact: string) => void;
}) {
    const { categories, districts } = useGrievanceMeta();
    const { t } = useI18n();

    // Fallback for missing grievancePage translations (defensive)
    const gp = t.grievancePage ?? {
        eyebrow: 'File a grievance',
        title: 'File a grievance',
        steps: [
            'Category',
            'Details',
            'Prior actions',
            'Attachments',
            'Contact',
            'Review',
        ],
        category: 'What is this about?',
        selectAbout: 'Select what your grievance is about...',
        aiCategoryHelp:
            'Leave the category blank and AI will suggest one from your description when you submit.',
        manualCategoryHelp: 'Choose a category for your grievance.',
        sensitive: 'Sensitive',
        sensitiveCase: 'Sensitive case',
        selectedCategory: 'Selected category:',
        where: 'Where did this happen?',
        district: 'District',
        happened: 'Tell us what happened',
        dictate: 'Dictate',
        stopDictation: 'Stop dictation',
        speechListening:
            'Listening... Speak clearly; your words will appear here.',
        speechHint:
            'Use your microphone to dictate. Review the text before submitting.',
        speechUnsupported:
            'Speech recognition is not supported in this browser.',
        speechError: 'Speech recognition could not be used.',
        locationLabel: 'Location / address description',
        gisCoordinates: 'GIS coordinates',
        currentLocation: 'Get Current Location',
        attachments: 'Add supporting files (optional)',
        contactQuestion: 'How should we reach you?',
        shareContact: 'Share my contact details',
        anonymous: 'File anonymously',
        fullName: 'Full name',
        yourName: 'Your name',
        phone: 'Phone',
        phonePlaceholder: 'e.g. +266 5900 1234',
        email: 'Email',
        emailPlaceholder: 'e.g. name@example.com',
        reviewTitle: 'Review',
        security: 'Security verification',
        securityReminder: 'Security reminder',
        securityReminderDetail:
            'Only share what is necessary. We do not ask for sensitive personal details beyond the information needed to review your case.',
        back: 'Back',
        continue: 'Continue',
        submit: 'Submit grievance',
        submitting: 'Submitting...',
        received: 'Grievance received',
        track: 'Track',
        describePlaceholder:
            'Describe what happened, when, and who or what was involved. The more detail, the faster we can act.',
        moreCharsNeeded: '{count} more characters needed',
        detailsReady: 'Looks good',
        locationManual: 'Location / Address Description (Manual)',
        locationExample: 'e.g. Main North 1, near Ha Abia junction',
        latitude: 'Latitude',
        longitude: 'Longitude',
        gisPicker: 'Interactive GIS Map Picker (Click map to set pin)',
        earlierGrievance: 'Is this related to an earlier grievance?',
        earlierReferencePlaceholder:
            'Earlier reference number, if known (e.g. GRM-2026-000001)',
        personalDetails: 'Personal details (optional)',
        contactDetails: 'Contact details (optional)',
        titleLabel: 'Title',
        firstName: 'First name',
        surname: 'Surname',
        address: 'Address',
        postcode: 'Postcode',
        mobile: 'Mobile phone number',
        preferredContactMethod: 'Preferred contact method',
        selectContactMethod: 'Select a contact method',
        letter: 'Letter',
        informalResolutionQuestion:
            'Have you attempted to resolve the grievance informally?',
        informalResolutionDetails:
            'If yes, provide details (e.g. when and with whom)',
        informalDetailsPlaceholder: 'When did you speak, and with whom?',
        previousGrievanceQuestion:
            'Have you lodged a grievance about this issue before?',
        previousGrievanceDetails: 'If yes, when?',
        previousDetailsPlaceholder:
            'When was it lodged? Include a reference number if known.',
        otherAgencyQuestion:
            'Have you lodged your grievance with any other agency?',
        otherAgencyDetails: 'If yes, to whom?',
        otherAgencyPlaceholder: 'Name of the other agency',
        yes: 'Yes',
        no: 'No',
        whenHappened: 'When it happened',
        whoInvolved: 'Who was involved?',
        peopleInvolvedPlaceholder: 'Names or roles, if known',
        requestedResolution: 'What would you like to happen to resolve this?',
        requestedResolutionPlaceholder:
            'Describe the action or outcome you are seeking',
        privacyNoticeTitle: 'Privacy notice',
        privacyNotice:
            'The personal information and documents you provide will be used only to assist with your grievance and will be stored securely.',
        whatHappensNextTitle: 'What happens next',
        whatHappensNext:
            'Your grievance will be allocated to an investigating officer, acknowledged within six working days, and you will be advised of the outcome in writing.',
        followUpContact:
            "An officer can follow up and you'll get updates as your case moves.",
        noFollowUp:
            'No follow-up messages, but your reference number still lets you check status.',
        contactInfoHelp:
            'Provide a phone number or an email so an officer can reach you.',
        keepReference:
            "Keep this tracking number safe. You'll need it to check the status of your case.",
        targetResponseBy: 'Target response by {date}.',
        trackThisGrievance: 'Track this grievance',
        fileAnother: 'File another',
    };

    const [step, setStep] = useState(1);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [confirmation, setConfirmation] = useState<{
        trackingNumber: string;
        referenceNumber: string | null;
        slaDue: string;
    } | null>(null);

    const page = usePage();
    const { speechToText, aiCategorySuggestionEnabled = false } =
        page.props as typeof page.props & FileGrievancePageProps;
    const initialCategory = page.url
        ? new URL(
              page.url,
              typeof window !== 'undefined'
                  ? window.location.origin
                  : 'http://localhost',
          ).searchParams.get('category')
        : null;

    const [categoryId, setCategoryId] = useState<string>(initialCategory ?? '');
    const [districtId, setDistrictId] = useState<string>('');
    const [description, setDescription] = useState('');
    const speech = useSpeechToText(
        speechToText?.language ?? 'en-ZA',
        (transcript) =>
            setDescription((current) => {
                const existing = current.trimEnd();

                return `${existing}${existing ? ' ' : ''}${transcript}`;
            }),
    );
    const voiceInputAvailable =
        speechToText?.enabled !== false &&
        (speechToText?.provider ?? 'browser') === 'browser';
    const [locationDescription, setLocationDescription] = useState('');
    const [incidentDate, setIncidentDate] = useState('');
    const [peopleInvolved, setPeopleInvolved] = useState('');
    const [requestedResolution, setRequestedResolution] = useState('');
    const [latitude, setLatitude] = useState('');
    const [longitude, setLongitude] = useState('');
    const [locating, setLocating] = useState(false);
    const [locError, setLocError] = useState<string | null>(null);
    const [metadata, setMetadata] = useState<Record<string, string>>({});
    const [photos, setPhotos] = useState<PendingFile[]>([]);
    const [isAnonymous, setIsAnonymous] = useState(false);
    const [complainantTitle, setComplainantTitle] = useState('');
    const [complainantFirstName, setComplainantFirstName] = useState('');
    const [complainantSurname, setComplainantSurname] = useState('');
    const [complainantAddress, setComplainantAddress] = useState('');
    const [complainantPostcode, setComplainantPostcode] = useState('');
    const [complainantMobilePhone, setComplainantMobilePhone] = useState('');
    const [preferredContactMethod, setPreferredContactMethod] = useState('');
    const [contactPhone, setContactPhone] = useState('');
    const [contactEmail, setContactEmail] = useState('');
    const [captchaToken, setCaptchaToken] = useState('');
    const [complainantAcknowledged, setComplainantAcknowledged] = useState(false);
    const [informalResolutionAttempted, setInformalResolutionAttempted] =
        useState<boolean | null>(null);
    const [informalResolutionDetails, setInformalResolutionDetails] =
        useState('');
    const [isPreviouslyLodged, setIsPreviouslyLodged] =
        useState<boolean | null>(null);
    const [previousGrievanceDetails, setPreviousGrievanceDetails] =
        useState('');
    const [lodgedWithOtherAgency, setLodgedWithOtherAgency] =
        useState<boolean | null>(null);
    const [otherAgencyName, setOtherAgencyName] = useState('');
    const [sourceGrievanceReference, setSourceGrievanceReference] =
        useState('');
    const contactName = [complainantFirstName, complainantSurname]
        .filter(Boolean)
        .join(' ');
    const preferredContactMethodLabel =
        preferredContactMethod === 'mobile'
            ? gp.mobile
            : preferredContactMethod === 'phone'
              ? gp.phone
              : preferredContactMethod === 'letter'
                ? gp.letter
                : preferredContactMethod === 'email'
                  ? gp.email
                  : '';

    const category =
        categories.find((c) => String(c.id) === categoryId) ?? null;
    const handleGetCurrentLocation = () => {
        if (!('geolocation' in navigator)) {
            setLocError('Geolocation is not supported by your browser.');

            return;
        }

        setLocating(true);
        setLocError(null);

        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setLatitude(pos.coords.latitude.toFixed(6));
                setLongitude(pos.coords.longitude.toFixed(6));
                setLocating(false);
            },
            (err) => {
                const msg =
                    err.code === err.PERMISSION_DENIED
                        ? 'Location permission denied. Please allow location access.'
                        : err.code === err.TIMEOUT
                          ? 'Location request timed out.'
                          : 'Unable to retrieve location.';
                setLocError(msg);
                setLocating(false);
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
        );
    };

    function addPhotos(list: FileList | null) {
        if (!list) {
            return;
        }

        const incoming = Array.from(list).slice(
            0,
            MAX_ATTACHMENTS - photos.length,
        );
        const next: PendingFile[] = incoming.map((file) => {
            let error: string | null = null;

            if (!ACCEPTED_MIME_TYPES.includes(file.type)) {
                error = 'Unsupported file type';
            } else if (file.size > MAX_ATTACHMENT_MB * 1024 * 1024) {
                error = `Larger than ${MAX_ATTACHMENT_MB}MB`;
            }

            return {
                id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2)}`,
                file,
                previewUrl: URL.createObjectURL(file),
                error,
            };
        });
        setPhotos((prev) => [...prev, ...next]);
    }

    function removePhoto(id: string) {
        setPhotos((prev) => {
            const target = prev.find((p) => p.id === id);

            if (target) {
                URL.revokeObjectURL(target.previewUrl);
            }

            return prev.filter((p) => p.id !== id);
        });
    }

    const canProceed = useMemo(() => {
        if (step === 1) {
            return Boolean(
                districtId && (categoryId || aiCategorySuggestionEnabled),
            );
        }

        if (step === 2) {
            return description.trim().length >= 20;
        }

        if (step === 3) {
            return (
                informalResolutionAttempted !== null &&
                (informalResolutionAttempted === false ||
                    informalResolutionDetails.trim().length > 0) &&
                isPreviouslyLodged !== null &&
                (isPreviouslyLodged === false ||
                    previousGrievanceDetails.trim().length > 0) &&
                lodgedWithOtherAgency !== null &&
                (lodgedWithOtherAgency === false ||
                    otherAgencyName.trim().length > 0)
            );
        }

        if (step === 4) {
            return photos.every((p) => !p.error);
        }

        if (step === 5) {
            return (
                isAnonymous ||
                contactPhone.trim().length > 0 ||
                complainantMobilePhone.trim().length > 0 ||
                contactEmail.trim().length > 0
            );
        }

        return true;
    }, [
        step,
        categoryId,
        districtId,
        aiCategorySuggestionEnabled,
        description,
        photos,
        isAnonymous,
        contactPhone,
        complainantMobilePhone,
        contactEmail,
        informalResolutionAttempted,
        informalResolutionDetails,
        isPreviouslyLodged,
        previousGrievanceDetails,
        lodgedWithOtherAgency,
        otherAgencyName,
    ]);

    async function handleSubmit() {
        setSubmitting(true);
        setError(null);

        try {
            const result = await submitGrievance(
                {
                    category_id: categoryId ? Number(categoryId) : null,
                    district_id: districtId ? Number(districtId) : null,
                    description,
                    location_description: locationDescription,
                    incident_date: incidentDate,
                    people_involved: peopleInvolved,
                    requested_resolution: requestedResolution,
                    latitude: latitude || null,
                    longitude: longitude || null,
                    metadata,
                    is_anonymous: isAnonymous,
                    contact_phone: contactPhone,
                    contact_email: contactEmail,
                    complainant_title: complainantTitle,
                    complainant_first_name: complainantFirstName,
                    complainant_surname: complainantSurname,
                    complainant_address: complainantAddress,
                    complainant_postcode: complainantPostcode,
                    complainant_mobile_phone: complainantMobilePhone,
                    preferred_contact_method: preferredContactMethod,
                    informal_resolution_attempted: informalResolutionAttempted,
                    informal_resolution_details: informalResolutionDetails,
                    is_previously_lodged: isPreviouslyLodged,
                    previous_grievance_details: previousGrievanceDetails,
                    lodged_with_other_agency: lodgedWithOtherAgency,
                    other_agency_name: otherAgencyName,
                    source_grievance_reference: sourceGrievanceReference,
                    complainant_acknowledged: complainantAcknowledged,
                    complainant_signature_name: isAnonymous ? '' : contactName,
                    complainant_signature_date: new Date().toISOString().slice(0, 10),
                },
                photos.filter((p) => !p.error).map((p) => p.file),
                captchaToken,
            );
            setConfirmation({
                trackingNumber: result.tracking_number,
                referenceNumber: result.reference_number,
                slaDue: result.sla_due_at,
            });
        } catch (submissionError) {
            setError(
                submissionError instanceof Error
                    ? submissionError.message
                    : 'We could not submit your grievance. Please try again.',
            );
        } finally {
            setSubmitting(false);
        }
    }

    function resetForm() {
        photos.forEach((p) => URL.revokeObjectURL(p.previewUrl));
        setConfirmation(null);
        setStep(1);
        setCategoryId('');
        setDistrictId('');
        setDescription('');
        setLocationDescription('');
        setIncidentDate('');
        setPeopleInvolved('');
        setRequestedResolution('');
        setLatitude('');
        setLongitude('');
        setLocError(null);
        setMetadata({});
        setPhotos([]);
        setIsAnonymous(false);
        setComplainantTitle('');
        setComplainantFirstName('');
        setComplainantSurname('');
        setComplainantAddress('');
        setComplainantPostcode('');
        setComplainantMobilePhone('');
        setPreferredContactMethod('');
        setContactPhone('');
        setContactEmail('');
        setCaptchaToken('');
        setComplainantAcknowledged(false);
        setInformalResolutionAttempted(null);
        setInformalResolutionDetails('');
        setIsPreviouslyLodged(null);
        setPreviousGrievanceDetails('');
        setLodgedWithOtherAgency(null);
        setOtherAgencyName('');
        setSourceGrievanceReference('');
    }

    if (confirmation) {
        return (
            <Card
                className="border"
                style={{
                    borderColor: 'var(--resolved)',
                    background: 'var(--resolved-bg)',
                }}
            >
                <CardContent className="p-8 text-center">
                    <CheckCircle2
                        className="mx-auto mb-4 h-10 w-10"
                        style={{ color: 'var(--resolved)' }}
                    />
                    <h2 className="mb-2 font-display text-2xl font-semibold">
                        {gp.received}
                    </h2>
                    <p
                        className="mb-6 text-sm"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        Keep this tracking number to check your grievance status. A formal reference number will be issued after registration.
                    </p>
                    <div
                        className="mx-auto mb-6 flex max-w-xs items-center justify-between rounded-md border px-4 py-3"
                        style={{
                            borderColor: 'var(--border)',
                            background: 'var(--bg-page)',
                        }}
                    >
                        <span className="font-mono text-lg font-semibold">
                            {confirmation.trackingNumber}
                        </span>
                        <button
                            type="button"
                            aria-label="Copy tracking number"
                            onClick={() =>
                                navigator.clipboard?.writeText(confirmation.trackingNumber)
                            }
                            className="rounded p-1.5 transition-colors hover:bg-black/5"
                        >
                            <Copy
                                className="h-4 w-4"
                                style={{ color: 'var(--text-secondary)' }}
                            />
                        </button>
                    </div>
                    {confirmation.referenceNumber && (
                        <p className="mb-4 text-sm font-medium">
                            Formal reference: {confirmation.referenceNumber}
                        </p>
                    )}
                    <p
                        className="mb-6 text-xs"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        {gp.targetResponseBy.replace(
                            '{date}',
                            formatDate(confirmation.slaDue),
                        )}
                    </p>
                    <div className="flex flex-wrap justify-center gap-3">
                        <Button
                            onClick={() =>
                                onFiled(
                                    confirmation.trackingNumber,
                                    isAnonymous
                                        ? ''
                                        : preferredContactMethod === 'mobile'
                                          ? complainantMobilePhone.trim() ||
                                            contactPhone.trim()
                                          : contactPhone.trim() ||
                                            complainantMobilePhone.trim() ||
                                            contactEmail.trim(),
                                )
                            }
                            style={{
                                background: 'var(--accent)',
                                color: '#FFFFFF',
                            }}
                        >
                            {gp.trackThisGrievance}{' '}
                            <ArrowRight className="ml-1 h-4 w-4" />
                        </Button>
                        <Button
                            variant="outline"
                            style={{
                                borderColor: 'var(--text-primary)',
                                color: 'var(--text-primary)',
                            }}
                            onClick={resetForm}
                        >
                            {gp.fileAnother}
                        </Button>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card
            className="border"
            style={{
                borderColor: 'var(--border)',
                background: 'var(--bg-raised)',
            }}
        >
            <CardContent className="p-6 md:p-8">
                <StepIndicator step={step} />
                <div
                    className="mb-6 flex flex-wrap items-center gap-2 rounded-md border p-3"
                    style={{
                        borderColor: 'var(--border)',
                        background: 'var(--bg-page)',
                    }}
                >
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={!speech.supported || !voiceInputAvailable}
                        aria-pressed={speech.listening}
                        onClick={speech.listening ? speech.stop : speech.start}
                        className="gap-1.5"
                    >
                        {speech.listening ? (
                            <MicOff className="h-4 w-4" />
                        ) : (
                            <Mic className="h-4 w-4" />
                        )}
                        {speech.listening ? gp.stopDictation : gp.dictate}
                    </Button>
                    <span
                        className="text-xs"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        {!speech.supported
                            ? gp.speechUnsupported
                            : !voiceInputAvailable
                              ? gp.speechError
                              : speech.listening
                                ? gp.speechListening
                                : gp.speechHint}
                    </span>
                    {speech.error && (
                        <span
                            role="alert"
                            className="w-full text-xs"
                            style={{ color: DANGER }}
                        >
                            {gp.speechError}
                        </span>
                    )}
                </div>

                {step === 1 && (
                    <div className="space-y-6">
                        <div>
                            <Label className="mb-2 block text-sm font-semibold">
                                {gp.category}
                            </Label>
                            <Select
                                value={categoryId}
                                onValueChange={setCategoryId}
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder={gp.selectAbout} />
                                </SelectTrigger>
                                <SelectContent>
                                    {categories.map((c) => (
                                        <SelectItem
                                            key={c.id}
                                            value={String(c.id)}
                                        >
                                            <div className="flex w-full items-center justify-between gap-2">
                                                <span>
                                                    {c.name}
                                                    {c.name_st
                                                        ? ` (${c.name_st})`
                                                        : ''}
                                                </span>
                                                {c.is_sensitive && (
                                                    <Badge
                                                        variant="outline"
                                                        className="ml-2 font-mono text-[10px]"
                                                        style={{
                                                            borderColor: DANGER,
                                                            color: DANGER,
                                                        }}
                                                    >
                                                        {gp.sensitive}
                                                    </Badge>
                                                )}
                                            </div>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <p
                                className="mt-1.5 text-xs"
                                style={{ color: 'var(--text-secondary)' }}
                            >
                                {aiCategorySuggestionEnabled
                                    ? gp.aiCategoryHelp
                                    : gp.manualCategoryHelp}
                            </p>
                            {category && (
                                <p
                                    className="mt-1.5 text-xs"
                                    style={{ color: 'var(--text-secondary)' }}
                                >
                                    {gp.selectedCategory}{' '}
                                    <span className="font-medium">
                                        {category.name}
                                    </span>
                                    {category.name_st &&
                                        ` (${category.name_st})`}
                                    {category.is_sensitive &&
                                        ' — Sensitive case'}
                                </p>
                            )}
                        </div>

                        <div
                            className="space-y-4 rounded-md border p-4"
                            style={{ borderColor: 'var(--border)' }}
                        >
                            <Label className="flex items-center gap-1.5 text-sm font-semibold">
                                <MapPin
                                    className="h-4 w-4"
                                    style={{ color: 'var(--accent-dark)' }}
                                />
                                {gp.where}
                            </Label>

                            <div>
                                <Label
                                    className="mb-2 block text-xs font-medium"
                                    style={{ color: 'var(--text-secondary)' }}
                                >
                                    {gp.district}
                                </Label>
                                <div className="flex flex-wrap gap-2">
                                    {districts.map((d) => {
                                        const selected =
                                            String(d.id) === districtId;

                                        return (
                                            <button
                                                key={d.id}
                                                type="button"
                                                aria-pressed={selected}
                                                onClick={() => {
                                                    setDistrictId(String(d.id));
                                                }}
                                                className="rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors"
                                                style={{
                                                    borderColor: selected
                                                        ? 'var(--accent)'
                                                        : 'var(--border)',
                                                    background: selected
                                                        ? 'var(--accent)'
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
                            </div>

                        </div>
                    </div>
                )}

                {step === 2 && (
                    <div className="space-y-5">
                        <div>
                            <Label
                                htmlFor="incidentDate"
                                className="mb-2 block text-sm font-semibold"
                            >
                                {gp.whenHappened}
                            </Label>
                            <DatePicker
                                id="incidentDate"
                                value={incidentDate}
                                onChange={setIncidentDate}
                            />
                        </div>

                        <div>
                            <Label className="mb-2 block text-sm font-semibold">
                                {gp.happened}
                            </Label>
                            <Textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder={gp.describePlaceholder}
                                className="min-h-35"
                            />
                            <p
                                className="mt-1 text-xs"
                                style={{ color: 'var(--text-secondary)' }}
                            >
                                {description.trim().length < 20
                                    ? gp.moreCharsNeeded.replace(
                                          '{count}',
                                          String(
                                              20 - description.trim().length,
                                          ),
                                      )
                                    : gp.detailsReady}
                            </p>
                        </div>

                        <div>
                            <Label
                                htmlFor="peopleInvolved"
                                className="mb-2 block text-sm font-semibold"
                            >
                                {gp.whoInvolved}
                            </Label>
                            <Textarea
                                id="peopleInvolved"
                                value={peopleInvolved}
                                onChange={(event) =>
                                    setPeopleInvolved(event.target.value)
                                }
                                placeholder={gp.peopleInvolvedPlaceholder}
                                className="min-h-20"
                            />
                        </div>

                        <div>
                            <Label
                                htmlFor="requestedResolution"
                                className="mb-2 block text-sm font-semibold"
                            >
                                {gp.requestedResolution}
                            </Label>
                            <Textarea
                                id="requestedResolution"
                                value={requestedResolution}
                                onChange={(event) =>
                                    setRequestedResolution(event.target.value)
                                }
                                placeholder={gp.requestedResolutionPlaceholder}
                                className="min-h-20"
                            />
                        </div>

                        <div
                            className="space-y-4 rounded-md border p-4"
                            style={{ borderColor: 'var(--border)' }}
                        >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <Label className="flex items-center gap-1.5 text-sm font-semibold">
                                    <MapPin
                                        className="h-4 w-4"
                                        style={{ color: 'var(--accent-dark)' }}
                                    />{' '}
                                    {gp.where}
                                </Label>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={handleGetCurrentLocation}
                                    disabled={locating}
                                    className="gap-1.5 text-xs"
                                >
                                    {locating ? (
                                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                    ) : (
                                        <MapPin
                                            className="h-3.5 w-3.5"
                                            style={{
                                                color: 'var(--accent-dark)',
                                            }}
                                        />
                                    )}
                                    {gp.currentLocation}
                                </Button>
                            </div>

                            {locError && (
                                <Alert
                                    style={{
                                        borderColor: DANGER,
                                        background: 'rgba(179,38,30,0.06)',
                                    }}
                                >
                                    <AlertTriangle
                                        className="h-4 w-4"
                                        style={{ color: DANGER }}
                                    />
                                    <AlertDescription
                                        style={{ color: DANGER }}
                                        className="text-xs"
                                    >
                                        {locError}
                                    </AlertDescription>
                                </Alert>
                            )}

                            <div>
                                <Label className="mb-1.5 block text-xs font-medium">
                                    {gp.locationManual}
                                </Label>
                                <Input
                                    value={locationDescription}
                                    onChange={(e) =>
                                        setLocationDescription(e.target.value)
                                    }
                                    placeholder={gp.locationExample}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <Label className="mb-1 block text-xs text-muted-foreground">
                                        {gp.latitude}
                                    </Label>
                                    <Input
                                        value={latitude}
                                        onChange={(e) =>
                                            setLatitude(e.target.value)
                                        }
                                        placeholder="-29.316700"
                                        className="font-mono text-xs"
                                    />
                                </div>
                                <div>
                                    <Label className="mb-1 block text-xs text-muted-foreground">
                                        {gp.longitude}
                                    </Label>
                                    <Input
                                        value={longitude}
                                        onChange={(e) =>
                                            setLongitude(e.target.value)
                                        }
                                        placeholder="27.483300"
                                        className="font-mono text-xs"
                                    />
                                </div>
                            </div>

                            <div className="pt-2">
                                <Label className="mb-2 block text-xs font-medium">
                                    {gp.gisPicker}
                                </Label>
                                <GisLocationPicker
                                    latitude={latitude}
                                    longitude={longitude}
                                    onLocationSelect={(lat, lng) => {
                                        setLatitude(lat);
                                        setLongitude(lng);
                                    }}
                                />
                            </div>
                        </div>

                        {category?.form_fields?.map((f) => (
                            <div key={f.key}>
                                <Label className="mb-2 block text-sm font-semibold">
                                    {f.label}
                                </Label>
                                <Input
                                    value={metadata[f.key] ?? ''}
                                    onChange={(e) =>
                                        setMetadata((m) => ({
                                            ...m,
                                            [f.key]: e.target.value,
                                        }))
                                    }
                                    placeholder={f.placeholder}
                                />
                            </div>
                        ))}
                    </div>
                )}

                {step === 3 && (
                    <div className="space-y-5">
                        <div
                            className="space-y-3 rounded-md border p-4"
                            style={{ borderColor: 'var(--border)' }}
                        >
                            <Label className="block text-sm font-semibold">
                                {gp.informalResolutionQuestion}
                            </Label>
                            <RadioGroup
                                value={
                                    informalResolutionAttempted === null
                                        ? ''
                                        : informalResolutionAttempted
                                          ? 'yes'
                                          : 'no'
                                }
                                onValueChange={(value) =>
                                    setInformalResolutionAttempted(
                                        value === 'yes',
                                    )
                                }
                                className="flex gap-5"
                            >
                                <label className="flex items-center gap-2 text-sm">
                                    <RadioGroupItem value="yes" />
                                    {gp.yes}
                                </label>
                                <label className="flex items-center gap-2 text-sm">
                                    <RadioGroupItem value="no" />
                                    {gp.no}
                                </label>
                            </RadioGroup>
                            {informalResolutionAttempted && (
                                <div>
                                    <Label
                                        htmlFor="informalResolutionDetails"
                                        className="mb-2 block text-sm"
                                    >
                                        {gp.informalResolutionDetails}
                                    </Label>
                                    <Textarea
                                        id="informalResolutionDetails"
                                        value={informalResolutionDetails}
                                        onChange={(event) =>
                                            setInformalResolutionDetails(
                                                event.target.value,
                                            )
                                        }
                                        placeholder={
                                            gp.informalDetailsPlaceholder
                                        }
                                        className="min-h-20"
                                    />
                                </div>
                            )}
                        </div>

                        <div
                            className="space-y-3 rounded-md border p-4"
                            style={{ borderColor: 'var(--border)' }}
                        >
                            <Label className="block text-sm font-semibold">
                                {gp.previousGrievanceQuestion}
                            </Label>
                            <RadioGroup
                                value={
                                    isPreviouslyLodged === null
                                        ? ''
                                        : isPreviouslyLodged
                                          ? 'yes'
                                          : 'no'
                                }
                                onValueChange={(value) => {
                                    const lodged = value === 'yes';
                                    setIsPreviouslyLodged(lodged);

                                    if (!lodged) {
                                        setPreviousGrievanceDetails('');
                                        setSourceGrievanceReference('');
                                    }
                                }}
                                className="flex gap-5"
                            >
                                <label className="flex items-center gap-2 text-sm">
                                    <RadioGroupItem value="yes" />
                                    {gp.yes}
                                </label>
                                <label className="flex items-center gap-2 text-sm">
                                    <RadioGroupItem value="no" />
                                    {gp.no}
                                </label>
                            </RadioGroup>
                            {isPreviouslyLodged && (
                                <div className="space-y-3">
                                    <div>
                                        <Label
                                            htmlFor="previousGrievanceDetails"
                                            className="mb-2 block text-sm"
                                        >
                                            {gp.previousGrievanceDetails}
                                        </Label>
                                        <Textarea
                                            id="previousGrievanceDetails"
                                            value={previousGrievanceDetails}
                                            onChange={(event) =>
                                                setPreviousGrievanceDetails(
                                                    event.target.value,
                                                )
                                            }
                                            placeholder={
                                                gp.previousDetailsPlaceholder
                                            }
                                            className="min-h-20"
                                        />
                                    </div>
                                    <Input
                                        value={sourceGrievanceReference}
                                        onChange={(event) =>
                                            setSourceGrievanceReference(
                                                event.target.value,
                                            )
                                        }
                                        placeholder={
                                            gp.earlierReferencePlaceholder
                                        }
                                    />
                                </div>
                            )}
                        </div>

                        <div
                            className="space-y-3 rounded-md border p-4"
                            style={{ borderColor: 'var(--border)' }}
                        >
                            <Label className="block text-sm font-semibold">
                                {gp.otherAgencyQuestion}
                            </Label>
                            <RadioGroup
                                value={
                                    lodgedWithOtherAgency === null
                                        ? ''
                                        : lodgedWithOtherAgency
                                          ? 'yes'
                                          : 'no'
                                }
                                onValueChange={(value) => {
                                    const lodged = value === 'yes';
                                    setLodgedWithOtherAgency(lodged);

                                    if (!lodged) {
                                        setOtherAgencyName('');
                                    }
                                }}
                                className="flex gap-5"
                            >
                                <label className="flex items-center gap-2 text-sm">
                                    <RadioGroupItem value="yes" />
                                    {gp.yes}
                                </label>
                                <label className="flex items-center gap-2 text-sm">
                                    <RadioGroupItem value="no" />
                                    {gp.no}
                                </label>
                            </RadioGroup>
                            {lodgedWithOtherAgency && (
                                <div>
                                    <Label
                                        htmlFor="otherAgencyName"
                                        className="mb-2 block text-sm"
                                    >
                                        {gp.otherAgencyDetails}
                                    </Label>
                                    <Input
                                        id="otherAgencyName"
                                        value={otherAgencyName}
                                        onChange={(event) =>
                                            setOtherAgencyName(
                                                event.target.value,
                                            )
                                        }
                                        placeholder={gp.otherAgencyPlaceholder}
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {step === 4 && (
                    <AttachmentsStep
                        files={photos}
                        onAdd={addPhotos}
                        onRemove={removePhoto}
                    />
                )}

                {step === 5 && (
                    <div className="space-y-6">
                        <div>
                            <Label className="mb-3 block text-sm font-semibold">
                                {gp.contactQuestion}
                            </Label>
                            <RadioGroup
                                value={isAnonymous ? 'anonymous' : 'contact'}
                                onValueChange={(v) =>
                                    setIsAnonymous(v === 'anonymous')
                                }
                                className="space-y-2.5"
                            >
                                <label
                                    className="flex cursor-pointer items-start gap-3 rounded-md border p-3.5"
                                    style={{
                                        borderColor: !isAnonymous
                                            ? 'var(--accent)'
                                            : 'var(--border)',
                                    }}
                                >
                                    <RadioGroupItem
                                        value="contact"
                                        className="mt-0.5"
                                    />
                                    <div>
                                        <p className="text-sm font-semibold">
                                            {gp.shareContact}
                                        </p>
                                        <p
                                            className="text-xs"
                                            style={{
                                                color: 'var(--text-secondary)',
                                            }}
                                        >
                                            {gp.followUpContact}
                                        </p>
                                    </div>
                                </label>
                                <label
                                    className="flex cursor-pointer items-start gap-3 rounded-md border p-3.5"
                                    style={{
                                        borderColor: isAnonymous
                                            ? 'var(--accent)'
                                            : 'var(--border)',
                                    }}
                                >
                                    <RadioGroupItem
                                        value="anonymous"
                                        className="mt-0.5"
                                    />
                                    <div className="flex items-start gap-2">
                                        <EyeOff
                                            className="mt-0.5 h-3.5 w-3.5 shrink-0"
                                            style={{
                                                color: 'var(--text-secondary)',
                                            }}
                                        />
                                        <div>
                                            <p className="text-sm font-semibold">
                                                {gp.anonymous}
                                            </p>
                                            <p
                                                className="text-xs"
                                                style={{
                                                    color: 'var(--text-secondary)',
                                                }}
                                            >
                                                {gp.noFollowUp}
                                            </p>
                                        </div>
                                    </div>
                                </label>
                            </RadioGroup>
                        </div>

                        {!isAnonymous && (
                            <div className="space-y-5">
                                <div
                                    className="space-y-4 rounded-md border p-4"
                                    style={{ borderColor: 'var(--border)' }}
                                >
                                    <p className="text-sm font-semibold">
                                        {gp.personalDetails}
                                    </p>
                                    <div>
                                        <Label className="mb-2 block text-sm">
                                            {gp.titleLabel}
                                        </Label>
                                        <Select
                                            value={complainantTitle}
                                            onValueChange={setComplainantTitle}
                                        >
                                            <SelectTrigger className="w-full">
                                                <SelectValue
                                                    placeholder={gp.titleLabel}
                                                />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {[
                                                    'Mr',
                                                    'Mrs',
                                                    'Ms',
                                                    'Miss',
                                                    'Other',
                                                ].map((title) => (
                                                    <SelectItem
                                                        key={title}
                                                        value={title}
                                                    >
                                                        {title}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div>
                                            <Label
                                                htmlFor="complainantFirstName"
                                                className="mb-2 block text-sm"
                                            >
                                                {gp.firstName}
                                            </Label>
                                            <Input
                                                id="complainantFirstName"
                                                value={complainantFirstName}
                                                onChange={(event) =>
                                                    setComplainantFirstName(
                                                        event.target.value,
                                                    )
                                                }
                                            />
                                        </div>
                                        <div>
                                            <Label
                                                htmlFor="complainantSurname"
                                                className="mb-2 block text-sm"
                                            >
                                                {gp.surname}
                                            </Label>
                                            <Input
                                                id="complainantSurname"
                                                value={complainantSurname}
                                                onChange={(event) =>
                                                    setComplainantSurname(
                                                        event.target.value,
                                                    )
                                                }
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <Label
                                            htmlFor="complainantAddress"
                                            className="mb-2 block text-sm"
                                        >
                                            {gp.address}
                                        </Label>
                                        <Input
                                            id="complainantAddress"
                                            value={complainantAddress}
                                            onChange={(event) =>
                                                setComplainantAddress(
                                                    event.target.value,
                                                )
                                            }
                                        />
                                    </div>
                                    <div>
                                        <Label
                                            htmlFor="complainantPostcode"
                                            className="mb-2 block text-sm"
                                        >
                                            {gp.postcode}
                                        </Label>
                                        <Input
                                            id="complainantPostcode"
                                            value={complainantPostcode}
                                            onChange={(event) =>
                                                setComplainantPostcode(
                                                    event.target.value,
                                                )
                                            }
                                        />
                                    </div>
                                </div>

                                <div
                                    className="space-y-4 rounded-md border p-4"
                                    style={{ borderColor: 'var(--border)' }}
                                >
                                    <p className="text-sm font-semibold">
                                        {gp.contactDetails}
                                    </p>
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div>
                                            <Label
                                                htmlFor="contactPhone"
                                                className="mb-2 flex items-center gap-1.5 text-sm font-semibold"
                                            >
                                                <Phone className="h-3.5 w-3.5" />
                                                {gp.phone}
                                            </Label>
                                            <Input
                                                id="contactPhone"
                                                value={contactPhone}
                                                onChange={(event) =>
                                                    setContactPhone(
                                                        event.target.value,
                                                    )
                                                }
                                                placeholder={gp.phonePlaceholder}
                                            />
                                        </div>
                                        <div>
                                            <Label
                                                htmlFor="complainantMobilePhone"
                                                className="mb-2 block text-sm font-semibold"
                                            >
                                                {gp.mobile}
                                            </Label>
                                            <Input
                                                id="complainantMobilePhone"
                                                value={complainantMobilePhone}
                                                onChange={(event) =>
                                                    setComplainantMobilePhone(
                                                        event.target.value,
                                                    )
                                                }
                                                placeholder={gp.phonePlaceholder}
                                            />
                                        </div>
                                        <div>
                                            <Label
                                                htmlFor="contactEmail"
                                                className="mb-2 flex items-center gap-1.5 text-sm font-semibold"
                                            >
                                                <Mail className="h-3.5 w-3.5" />
                                                {gp.email}
                                            </Label>
                                            <Input
                                                id="contactEmail"
                                                type="email"
                                                value={contactEmail}
                                                onChange={(event) =>
                                                    setContactEmail(
                                                        event.target.value,
                                                    )
                                                }
                                                placeholder={gp.emailPlaceholder}
                                            />
                                        </div>
                                        <div>
                                            <Label className="mb-2 block text-sm">
                                                {gp.preferredContactMethod}
                                            </Label>
                                            <Select
                                                value={preferredContactMethod}
                                                onValueChange={
                                                    setPreferredContactMethod
                                                }
                                            >
                                                <SelectTrigger className="w-full">
                                                    <SelectValue
                                                        placeholder={
                                                            gp.selectContactMethod
                                                        }
                                                    />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {[
                                                        ['mobile', gp.mobile],
                                                        ['phone', gp.phone],
                                                        ['letter', gp.letter],
                                                        ['email', gp.email],
                                                    ].map(([value, label]) => (
                                                        <SelectItem
                                                            key={value}
                                                            value={value}
                                                        >
                                                            {label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                    <p
                                        className="text-xs"
                                        style={{
                                            color: 'var(--text-secondary)',
                                        }}
                                    >
                                        {gp.contactInfoHelp}
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {step === 6 && (
                    <div className="space-y-5">
                        <div
                            className="rounded-md border p-5"
                            style={{
                                borderColor: 'var(--border)',
                                background: 'var(--bg-page)',
                            }}
                        >
                            <dl className="space-y-3 text-sm">
                                <div className="flex justify-between gap-4">
                                    <dt
                                        style={{
                                            color: 'var(--text-secondary)',
                                        }}
                                    >
                                        {gp.category}
                                    </dt>
                                    <dd className="text-right font-medium">
                                        {category?.name}
                                    </dd>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <dt
                                        style={{
                                            color: 'var(--text-secondary)',
                                        }}
                                    >
                                        {gp.district}
                                    </dt>
                                    <dd className="text-right font-medium">
                                        {
                                            districts.find(
                                                (d) =>
                                                    String(d.id) === districtId,
                                            )?.name
                                        }
                                    </dd>
                                </div>
                                {locationDescription && (
                                    <div className="flex justify-between gap-4">
                                        <dt
                                            style={{
                                                color: 'var(--text-secondary)',
                                            }}
                                        >
                                            Location
                                        </dt>
                                        <dd className="text-right font-medium">
                                            {locationDescription}
                                        </dd>
                                    </div>
                                )}
                                {(latitude || longitude) && (
                                    <div className="flex justify-between gap-4">
                                        <dt
                                            style={{
                                                color: 'var(--text-secondary)',
                                            }}
                                        >
                                            GIS Coordinates
                                        </dt>
                                        <dd className="text-right font-mono text-xs font-medium">
                                            {latitude}, {longitude}
                                        </dd>
                                    </div>
                                )}
                                <Separator
                                    style={{ background: 'var(--border)' }}
                                />
                                <div>
                                    <dt
                                        className="mb-1"
                                        style={{
                                            color: 'var(--text-secondary)',
                                        }}
                                    >
                                        Description
                                    </dt>
                                    <dd className="leading-relaxed">
                                        {description}
                                    </dd>
                                </div>
                                {incidentDate && (
                                    <div className="flex justify-between gap-4">
                                        <dt
                                            style={{
                                                color: 'var(--text-secondary)',
                                            }}
                                        >
                                            {gp.whenHappened}
                                        </dt>
                                        <dd className="text-right font-medium">
                                            {incidentDate}
                                        </dd>
                                    </div>
                                )}
                                {peopleInvolved && (
                                    <div>
                                        <dt
                                            className="mb-1"
                                            style={{
                                                color: 'var(--text-secondary)',
                                            }}
                                        >
                                            {gp.whoInvolved}
                                        </dt>
                                        <dd>{peopleInvolved}</dd>
                                    </div>
                                )}
                                {requestedResolution && (
                                    <div>
                                        <dt
                                            className="mb-1"
                                            style={{
                                                color: 'var(--text-secondary)',
                                            }}
                                        >
                                            {gp.requestedResolution}
                                        </dt>
                                        <dd>{requestedResolution}</dd>
                                    </div>
                                )}
                                <Separator
                                    style={{ background: 'var(--border)' }}
                                />
                                <div className="flex justify-between gap-4">
                                    <dt
                                        style={{
                                            color: 'var(--text-secondary)',
                                        }}
                                    >
                                        {gp.informalResolutionQuestion}
                                    </dt>
                                    <dd className="text-right font-medium">
                                        {informalResolutionAttempted
                                            ? gp.yes
                                            : gp.no}
                                    </dd>
                                </div>
                                {informalResolutionDetails && (
                                    <div>
                                        <dt
                                            className="mb-1"
                                            style={{
                                                color: 'var(--text-secondary)',
                                            }}
                                        >
                                            {gp.informalResolutionDetails}
                                        </dt>
                                        <dd>{informalResolutionDetails}</dd>
                                    </div>
                                )}
                                <div className="flex justify-between gap-4">
                                    <dt
                                        style={{
                                            color: 'var(--text-secondary)',
                                        }}
                                    >
                                        {gp.previousGrievanceQuestion}
                                    </dt>
                                    <dd className="text-right font-medium">
                                        {isPreviouslyLodged ? gp.yes : gp.no}
                                    </dd>
                                </div>
                                {previousGrievanceDetails && (
                                    <div>
                                        <dt
                                            className="mb-1"
                                            style={{
                                                color: 'var(--text-secondary)',
                                            }}
                                        >
                                            {gp.previousGrievanceDetails}
                                        </dt>
                                        <dd>{previousGrievanceDetails}</dd>
                                    </div>
                                )}
                                <div className="flex justify-between gap-4">
                                    <dt
                                        style={{
                                            color: 'var(--text-secondary)',
                                        }}
                                    >
                                        {gp.otherAgencyQuestion}
                                    </dt>
                                    <dd className="text-right font-medium">
                                        {lodgedWithOtherAgency
                                            ? gp.yes
                                            : gp.no}
                                    </dd>
                                </div>
                                {otherAgencyName && (
                                    <div>
                                        <dt
                                            className="mb-1"
                                            style={{
                                                color: 'var(--text-secondary)',
                                            }}
                                        >
                                            {gp.otherAgencyDetails}
                                        </dt>
                                        <dd>{otherAgencyName}</dd>
                                    </div>
                                )}
                                <Separator
                                    style={{ background: 'var(--border)' }}
                                />
                                <div className="flex justify-between gap-4">
                                    <dt
                                        style={{
                                            color: 'var(--text-secondary)',
                                        }}
                                    >
                                        Photos
                                    </dt>
                                    <dd className="text-right font-medium">
                                        {photos.filter((p) => !p.error).length}{' '}
                                        attached
                                    </dd>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <dt
                                        style={{
                                            color: 'var(--text-secondary)',
                                        }}
                                    >
                                        Filing as
                                    </dt>
                                    <dd className="text-right font-medium">
                                        {isAnonymous
                                            ? 'Anonymous'
                                            : contactName ||
                                              'Named complainant'}
                                    </dd>
                                </div>
                                {!isAnonymous && (
                                    <>
                                        {(complainantTitle ||
                                            complainantAddress ||
                                            complainantPostcode) && (
                                            <div>
                                                <dt
                                                    className="mb-1"
                                                    style={{
                                                        color: 'var(--text-secondary)',
                                                    }}
                                                >
                                                    {gp.personalDetails}
                                                </dt>
                                                <dd>
                                                    {complainantTitle &&
                                                        `${complainantTitle} `}
                                                    {contactName}
                                                    {complainantAddress &&
                                                        ` — ${complainantAddress}`}
                                                    {complainantPostcode &&
                                                        `, ${complainantPostcode}`}
                                                </dd>
                                            </div>
                                        )}
                                        {(contactPhone ||
                                            complainantMobilePhone ||
                                            contactEmail ||
                                            preferredContactMethod) && (
                                            <div>
                                                <dt
                                                    className="mb-1"
                                                    style={{
                                                        color: 'var(--text-secondary)',
                                                    }}
                                                >
                                                    {gp.contactDetails}
                                                </dt>
                                                <dd>
                                                    {contactPhone ||
                                                        complainantMobilePhone}
                                                    {contactEmail &&
                                                        ` · ${contactEmail}`}
                                                    {preferredContactMethod &&
                                                        ` · ${preferredContactMethodLabel}`}
                                                </dd>
                                            </div>
                                        )}
                                    </>
                                )}
                            </dl>
                        </div>

                        {photos.filter((p) => !p.error).length > 0 && (
                            <div className="flex flex-wrap gap-2">
                                {photos
                                    .filter((p) => !p.error)
                                    .map((p) => (
                                        <img
                                            key={p.id}
                                            src={p.previewUrl}
                                            alt={p.file.name}
                                            className="h-14 w-14 rounded-md border object-cover"
                                            style={{
                                                borderColor: 'var(--border)',
                                            }}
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
                                <p
                                    className="text-xs"
                                    style={{ color: 'var(--text-secondary)' }}
                                >
                                    {gp.privacyNotice}
                                </p>
                            </div>
                            <div>
                                <p className="mb-1 text-sm font-semibold">
                                    {gp.whatHappensNextTitle}
                                </p>
                                <p
                                    className="text-xs"
                                    style={{ color: 'var(--text-secondary)' }}
                                >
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
                            <p
                                className="mb-3 text-xs"
                                style={{ color: 'var(--text-secondary)' }}
                            >
                                Please complete this check before submitting. It
                                protects the grievance service from automated
                                abuse.
                            </p>
                            <CaptchaWidget onToken={setCaptchaToken} />
                        </div>

                        <div
                            className="flex min-w-0 items-start gap-3 rounded-md border p-4 text-sm leading-relaxed"
                            style={{ borderColor: 'var(--border)' }}
                        >
                            <Checkbox
                                id="complainantAcknowledged"
                                checked={complainantAcknowledged}
                                aria-required="true"
                                onCheckedChange={(checked) =>
                                    setComplainantAcknowledged(checked === true)
                                }
                                className="mt-0.5"
                            />
                            <Label
                                htmlFor="complainantAcknowledged"
                                className="min-w-0 flex-1 cursor-pointer"
                            >
                                {gp.acknowledgment}
                            </Label>
                        </div>
                    </div>
                )}

                <div className="mt-4 flex items-center justify-between">
                    <Button
                        variant="ghost"
                        disabled={step === 1}
                        onClick={() => setStep((s) => s - 1)}
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        <ArrowLeft className="mr-1 h-4 w-4" /> {gp.back}
                    </Button>
                    {step < gp.steps.length ? (
                        <Button
                            disabled={!canProceed}
                            onClick={() => setStep((s) => s + 1)}
                            style={{
                                background: 'var(--accent)',
                                color: '#FFFFFF',
                            }}
                        >
                            {gp.continue}{' '}
                            <ArrowRight className="ml-1 h-4 w-4" />
                        </Button>
                    ) : (
                        <Button
                            disabled={
                                submitting ||
                                !captchaToken ||
                                !complainantAcknowledged
                            }
                            onClick={handleSubmit}
                            style={{
                                background: 'var(--accent)',
                                color: '#FFFFFF',
                            }}
                        >
                            {submitting ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />{' '}
                                    {gp.submitting}
                                </>
                            ) : (
                                <>
                                    {gp.submit}{' '}
                                    <ArrowRight className="ml-1 h-4 w-4" />
                                </>
                            )}
                        </Button>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}

// ---------------------------------------------------------------------------
// Tracking panel
// ---------------------------------------------------------------------------

function Timeline({
    history,
    currentStatus,
}: {
    history: StatusHistoryEntry[];
    currentStatus: GrievanceStatus;
}) {
    const { statusMeta, statusOrder } = useGrievanceMeta();
    const byStatus = new Map(history.map((h) => [h.to_status, h]));
    const currentIndex = statusOrder.indexOf(currentStatus);

    return (
        <div className="space-y-0">
            {statusOrder.map((status, i) => {
                const entry = byStatus.get(status);
                const done =
                    currentIndex >= 0 ? i <= currentIndex : Boolean(entry);
                const isCurrent = status === currentStatus;
                const meta = statusMeta[status];
                const Icon = meta.icon;
                const isLast = i === statusOrder.length - 1;

                return (
                    <div key={status} className="flex gap-3">
                        <div className="flex flex-col items-center">
                            <div
                                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                                style={{
                                    background: done
                                        ? meta.color
                                        : 'transparent',
                                    border: `1.5px solid ${done ? meta.color : 'var(--border)'}`,
                                }}
                            >
                                <Icon
                                    className="h-3.5 w-3.5"
                                    style={{
                                        color: done
                                            ? '#fff'
                                            : 'var(--text-secondary)',
                                    }}
                                />
                            </div>
                            {!isLast && (
                                <div
                                    className="w-px flex-1"
                                    style={{
                                        background:
                                            i < currentIndex
                                                ? meta.color
                                                : 'var(--border)',
                                        minHeight: 28,
                                    }}
                                />
                            )}
                        </div>
                        <div className="pb-7">
                            <p
                                className="text-sm font-semibold"
                                style={{
                                    color: done
                                        ? 'var(--text-primary)'
                                        : 'var(--text-secondary)',
                                }}
                            >
                                {meta.label}
                                {isCurrent && (
                                    <span
                                        className="ml-2 text-xs font-normal"
                                        style={{
                                            color: 'var(--text-secondary)',
                                        }}
                                    >
                                        current stage
                                    </span>
                                )}
                            </p>
                            {entry?.changed_at && (
                                <p
                                    className="text-xs"
                                    style={{ color: 'var(--text-secondary)' }}
                                >
                                    {formatDateTime(entry.changed_at)}
                                </p>
                            )}
                            {entry?.note && (
                                <p
                                    className="mt-1 text-xs leading-relaxed"
                                    style={{ color: 'var(--text-secondary)' }}
                                >
                                    {entry.note}
                                </p>
                            )}
                        </div>
                    </div>
                );
            })}
            {(currentStatus === 'escalated' ||
                currentStatus === 'rejected' ||
                currentStatus === 'reopened') && (
                <div className="flex gap-3">
                    <div
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                        style={{
                            background: statusMeta[currentStatus].color,
                            border: '1.5px solid transparent',
                        }}
                    >
                        {React.createElement(statusMeta[currentStatus].icon, {
                            className: 'h-3.5 w-3.5',
                            style: { color: '#fff' },
                        })}
                    </div>
                    <div>
                        <p className="text-sm font-semibold">
                            {statusMeta[currentStatus].label}
                        </p>
                        <p
                            className="text-xs"
                            style={{ color: 'var(--text-secondary)' }}
                        >
                            {statusMeta[currentStatus].description}
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
function useNow(refreshMs = 60000) {
    const [now, setNow] = useState<number | null>(null);

    useEffect(() => {
        let cancelled = false;

        const tick = () => {
            if (!cancelled) {
                setNow(Date.now());
            }
        };

        // deferred so it isn't a synchronous setState call inside the effect body
        Promise.resolve().then(tick);
        const id = setInterval(tick, refreshMs);

        return () => {
            cancelled = true;
            clearInterval(id);
        };
    }, [refreshMs]);

    return now;
}
function SlaBanner({ grievance }: { grievance: TrackedGrievance }) {
    const now = useNow();

    if (
        !grievance.sla_due_at ||
        grievance.status === 'resolved' ||
        grievance.status === 'closed'
    ) {
        return null;
    }

    if (now === null) {
        return null; // haven't read the clock yet — render nothing rather than guess
    }

    const due = new Date(grievance.sla_due_at).getTime();
    const daysLeft = Math.ceil((due - now) / 86400000);
    const overdue = daysLeft < 0;

    return (
        <Alert
            style={{
                borderColor: overdue ? DANGER : 'var(--border)',
                background: overdue ? 'rgba(179,38,30,0.06)' : 'var(--bg-page)',
            }}
        >
            <AlertDescription
                style={{ color: overdue ? DANGER : 'var(--text-secondary)' }}
            >
                {overdue
                    ? `This case is past its target response date (${formatDate(grievance.sla_due_at)}).`
                    : `Target response by ${formatDate(grievance.sla_due_at)} - ${daysLeft} day${daysLeft === 1 ? '' : 's'} left.`}
            </AlertDescription>
        </Alert>
    );
}

function AttachmentsGallery({ attachments }: { attachments: AttachmentT[] }) {
    if (attachments.length === 0) {
        return null;
    }

    return (
        <div>
            <h3 className="mb-3 flex items-center gap-1.5 text-sm font-semibold">
                <ImagePlus className="h-3.5 w-3.5" /> Photos submitted
            </h3>
            <div className="flex flex-wrap gap-2">
                {attachments.map((a) => (
                    <a key={a.id} href={a.url} target="_blank" rel="noreferrer">
                        <img
                            src={a.url}
                            alt={a.original_filename}
                            className="h-16 w-16 rounded-md border object-cover"
                            style={{ borderColor: 'var(--border)' }}
                        />
                    </a>
                ))}
            </div>
        </div>
    );
}

function MessageThread({
    grievance,
    onSent,
}: {
    grievance: TrackedGrievance;
    onSent: (m: GrievanceMessageT) => void;
}) {
    const [draft, setDraft] = useState('');
    const [sending, setSending] = useState(false);
    const closed =
        grievance.status === 'closed' || grievance.status === 'rejected';

    async function handleSend() {
        if (!draft.trim()) {
            return;
        }

        setSending(true);
        const msg = await sendCitizenMessage(
                            grievance.tracking_number,
            draft.trim(),
            grievance.tracking_contact ?? '',
        );
        onSent(msg);
        setDraft('');
        setSending(false);
    }

    return (
        <div>
            <h3 className="mb-3 text-sm font-semibold">Messages</h3>
            <div
                className="mb-3 max-h-72 space-y-3 overflow-y-auto rounded-md border p-4"
                style={{ borderColor: 'var(--border)' }}
            >
                {grievance.messages.length === 0 && (
                    <p
                        className="text-xs"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        No messages yet.
                    </p>
                )}
                {grievance.messages.map((m) => (
                    <div
                        key={m.id}
                        className={`flex ${m.sender === 'citizen' ? 'justify-end' : 'justify-start'}`}
                    >
                        <div
                            className="max-w-[80%] rounded-md px-3.5 py-2.5"
                            style={{
                                background:
                                    m.sender === 'citizen'
                                        ? 'var(--accent)'
                                        : 'var(--bg-raised)',
                                color:
                                    m.sender === 'citizen'
                                        ? '#14213D'
                                        : 'var(--text-primary)',
                            }}
                        >
                            <p className="text-sm leading-relaxed">{m.body}</p>
                            <p
                                className="mt-1 text-[10px]"
                                style={{
                                    color:
                                        m.sender === 'citizen'
                                            ? 'rgba(20,33,61,0.65)'
                                            : 'var(--text-secondary)',
                                }}
                            >
                                {m.sender === 'citizen' ? 'You' : 'Officer'} -{' '}
                                {formatDateTime(m.created_at)}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
            {!closed ? (
                <div className="flex gap-2">
                    <Input
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        placeholder="Write a reply..."
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    />
                    <Button
                        onClick={handleSend}
                        disabled={sending || !draft.trim()}
                        style={{
                            background: 'var(--accent)',
                            color: '#FFFFFF',
                        }}
                    >
                        {sending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <Send className="h-4 w-4" />
                        )}
                    </Button>
                </div>
            ) : (
                <p
                    className="text-xs"
                    style={{ color: 'var(--text-secondary)' }}
                >
                    This case is closed and no longer accepting messages.
                </p>
            )}
        </div>
    );
}

function RatingWidget({
    grievance,
    onRecorded,
}: {
    grievance: TrackedGrievance;
    onRecorded: (
        response: 'satisfied' | 'not_satisfied',
        recordedAt: string,
    ) => void;
}) {
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleResponse(satisfied: boolean) {
        setSubmitting(true);
        setError(null);

        try {
            const result = await submitSatisfaction(
                grievance.tracking_number,
                satisfied,
                grievance.tracking_contact ?? '',
            );
            onRecorded(result.satisfaction, result.recorded_at);
        } catch (reason) {
            setError(
                reason instanceof Error
                    ? reason.message
                    : 'Unable to record your response. Please try again.',
            );
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div
            className="rounded-md border p-5"
            style={{
                borderColor: 'var(--resolved)',
                background: 'var(--resolved-bg)',
            }}
        >
            <p className="mb-1 flex items-center gap-2 text-sm font-semibold">
                <CheckCircle2
                    className="h-4 w-4"
                    style={{ color: 'var(--resolved)' }}
                />
                Resolution recorded
            </p>
            {grievance.resolution?.summary && (
                <p
                    className="mb-3 text-sm leading-relaxed"
                    style={{ color: 'var(--text-secondary)' }}
                >
                    {grievance.resolution.summary}
                </p>
            )}
            {grievance.resolution?.resolved_at && (
                <p
                    className="mb-4 text-xs"
                    style={{ color: 'var(--text-secondary)' }}
                >
                    Resolved {formatDate(grievance.resolution.resolved_at)}
                </p>
            )}
            <Separator
                className="mb-4"
                style={{ background: 'var(--border)' }}
            />
            {grievance.complainant_satisfaction ? (
                <div>
                    <p className="text-sm">
                        Your response:{' '}
                        <strong>
                            {grievance.complainant_satisfaction === 'satisfied'
                                ? 'Satisfied'
                                : 'Not Satisfied'}
                        </strong>
                    </p>
                    <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                        Thank you. Your acknowledgement has been recorded
                        {grievance.complainant_satisfaction_at
                            ? ` on ${formatDateTime(grievance.complainant_satisfaction_at)}`
                            : ''}
                        .
                    </p>
                </div>
            ) : (
                <>
                    <p className="mb-2 text-sm font-medium">
                        Are you satisfied with the outcome of your grievance?
                    </p>
                    <div className="flex gap-2">
                        <Button
                            type="button"
                            onClick={() => handleResponse(true)}
                            disabled={submitting}
                        >
                            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                            Satisfied
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => handleResponse(false)}
                            disabled={submitting}
                        >
                            Not Satisfied
                        </Button>
                    </div>
                    {error && <p className="mt-2 text-sm text-destructive" role="alert">{error}</p>}
                </>
            )}
        </div>
    );
}

function TrackGrievancePanel({
    prefillRef,
    prefillContact,
}: {
    prefillRef: string | null;
    prefillContact: string;
}) {
    const { t } = useI18n();
    const gp = t.grievancePage;
    const [reference, setReference] = useState(prefillRef ?? '');
    const [contact, setContact] = useState(prefillContact);
    const [loading, setLoading] = useState(false);
    const [notFound, setNotFound] = useState(false);
    const [grievance, setGrievance] = useState<TrackedGrievance | null>(null);

    async function performTrack(ref: string, contactValue: string) {
        if (!ref.trim()) {
            return;
        }

        setLoading(true);
        setNotFound(false);
        setGrievance(null);

        try {
            const result = await trackGrievance(ref, contactValue);

            setGrievance(
                result
                    ? { ...result, tracking_contact: contactValue.trim() }
                    : null,
            );
            setNotFound(!result);
        } catch {
            setNotFound(true);
        } finally {
            setLoading(false);
        }
    }

    function handleTrack() {
        performTrack(reference, contact);
    }

    React.useEffect(() => {
        if (!prefillRef) {
            return;
        }

        let cancelled = false;

        Promise.resolve().then(() => {
            if (!cancelled) {
                setReference(prefillRef);
                setContact(prefillContact);
                performTrack(prefillRef, prefillContact);
            }
        });

        return () => {
            cancelled = true;
        };
    }, [prefillRef, prefillContact]);

    return (
        <div className="space-y-6">
            <Card
                className="border"
                style={{
                    borderColor: 'var(--border)',
                    background: 'var(--bg-raised)',
                }}
            >
                <CardContent className="p-6">
                    <div className="grid gap-4 sm:grid-cols-[2fr_2fr_auto] sm:items-end">
                        <div>
                            <Label className="mb-2 block text-sm font-semibold">
                                Tracking number or grievance reference
                            </Label>
                            <Input
                                value={reference}
                                onChange={(e) => setReference(e.target.value)}
                                placeholder="Enter your TRK number or GRM number"
                                className="font-mono"
                            />
                        </div>
                        <div>
                            <Label className="mb-2 block text-sm font-semibold">
                                {gp.trackingContactLabel}
                            </Label>
                            <Input
                                value={contact}
                                onChange={(e) => setContact(e.target.value)}
                                placeholder={gp.trackingContactLabel}
                            />
                            <p
                                className="mt-1.5 text-xs leading-relaxed"
                                style={{ color: 'var(--text-secondary)' }}
                            >
                                {gp.trackingContactHelp}
                            </p>
                        </div>
                        <Button
                            onClick={handleTrack}
                            disabled={loading || !reference.trim()}
                            style={{
                                background: 'var(--accent)',
                                color: '#FFFFFF',
                            }}
                        >
                            {loading ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <Search className="h-4 w-4" />
                            )}
                            <span className="ml-1.5">Track</span>
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {notFound && (
                <Alert style={{ borderColor: DANGER }}>
                    <AlertDescription style={{ color: DANGER }}>
                        We couldn't find a grievance matching that number and
                        contact. Enter either the tracking number (TRK-...) or
                        grievance number (GRM-...). Anonymous grievances can
                        be tracked using the number alone; named grievances
                        require the phone or email provided when filing.
                    </AlertDescription>
                </Alert>
            )}

            {grievance && (
                <div className="space-y-6">
                    <Card
                        className="border"
                        style={{
                            borderColor: 'var(--border)',
                            background: 'var(--bg-page)',
                        }}
                    >
                        <CardContent className="p-6">
                            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <p
                                        className="font-mono text-xs"
                                        style={{
                                            color: 'var(--text-secondary)',
                                        }}
                                    >
                                        {grievance.tracking_number}
                                    </p>
                                    {grievance.reference_number && (
                                        <p className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
                                            Formal reference: {grievance.reference_number}
                                        </p>
                                    )}
                                    <h2 className="font-display text-xl font-semibold">
                                        {grievance.category_name}
                                    </h2>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <StatusBadge status={grievance.status} />
                                    <PriorityBadge
                                        priority={grievance.priority}
                                    />
                                </div>
                            </div>
                            <p
                                className="mb-4 text-sm leading-relaxed"
                                style={{ color: 'var(--text-secondary)' }}
                            >
                                {grievance.description}
                            </p>
                            <div
                                className="flex flex-wrap gap-x-6 gap-y-1 text-xs"
                                style={{ color: 'var(--text-secondary)' }}
                            >
                                {grievance.division_name && (
                                    <span>
                                        Handled by {grievance.division_name}
                                    </span>
                                )}
                                {grievance.location_description && (
                                    <span className="flex items-center gap-1">
                                        <MapPin className="h-3 w-3" />{' '}
                                        {grievance.location_description}
                                    </span>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    <SlaBanner grievance={grievance} />

                    {grievance.escalation && (
                        <Alert
                            style={{
                                borderColor: DANGER,
                                background: 'rgba(179,38,30,0.06)',
                            }}
                        >
                            <ShieldAlert
                                className="h-4 w-4"
                                style={{ color: DANGER }}
                            />
                            <AlertDescription style={{ color: DANGER }}>
                                Escalated to {grievance.escalation.level} on{' '}
                                {formatDate(grievance.escalation.escalated_at)}:{' '}
                                {grievance.escalation.reason}
                            </AlertDescription>
                        </Alert>
                    )}

                    <div className="grid gap-6 md:grid-cols-2">
                        <Card
                            className="border"
                            style={{
                                borderColor: 'var(--border)',
                                background: 'var(--bg-raised)',
                            }}
                        >
                            <CardContent className="space-y-6 p-6">
                                <div>
                                    <h3 className="mb-4 text-sm font-semibold">
                                        Case timeline
                                    </h3>
                                    <Timeline
                                        history={grievance.history}
                                        currentStatus={grievance.status}
                                    />
                                </div>
                                <AttachmentsGallery
                                    attachments={grievance.attachments}
                                />
                            </CardContent>
                        </Card>

                        <Card
                            className="border"
                            style={{
                                borderColor: 'var(--border)',
                                background: 'var(--bg-raised)',
                            }}
                        >
                            <CardContent className="p-6">
                                <MessageThread
                                    grievance={grievance}
                                    onSent={(m) =>
                                        setGrievance((g) =>
                                            g
                                                ? {
                                                      ...g,
                                                      messages: [
                                                          ...g.messages,
                                                          m,
                                                      ],
                                                  }
                                                : g,
                                        )
                                    }
                                />
                            </CardContent>
                        </Card>
                    </div>

                    {(grievance.status === 'resolved' ||
                        grievance.status === 'closed') && (
                        <RatingWidget
                            grievance={grievance}
                            onRecorded={(response, recordedAt) =>
                                setGrievance((current) =>
                                    current
                                        ? {
                                              ...current,
                                              complainant_satisfaction: response,
                                              complainant_satisfaction_at: recordedAt,
                                          }
                                        : current,
                                )
                            }
                        />
                    )}
                </div>
            )}
        </div>
    );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

function GrievanceHubContent() {
    const { loading, error } = useGrievanceMeta();
    const { t } = useI18n();
    const [tab, setTab] = useState<'file' | 'track'>('file');
    const [prefillRef, setPrefillRef] = useState<string | null>(null);
    const [prefillContact, setPrefillContact] = useState('');

    // Fallback for missing grievancePage translations (defensive)
    const gp = t.grievancePage ?? {
        eyebrow: 'File a grievance',
        title: 'File a grievance',
        sub: 'Try to resolve your concern informally first. If it remains unresolved, submit it through the helpdesk.',
    };

    return (
        <section className="mx-auto max-w-4xl px-6 py-16">
            <SectionHeader
                eyebrow={gp.eyebrow}
                title={tab === 'file' ? gp.title : gp.title}
                sub={
                    tab === 'file'
                        ? gp.sub
                        : 'Enter your reference number to see the current status, updates, and any response from your case officer.'
                }
            />

            {error ? (
                <MetaErrorState message={error} />
            ) : loading ? (
                <MetaLoadingState />
            ) : (
                <Tabs
                    value={tab}
                    onValueChange={(v) => setTab(v as 'file' | 'track')}
                    className="w-full"
                >
                    <TabsList
                        className="mx-auto mb-8 grid max-w-xs grid-cols-2"
                        style={{ background: 'var(--bg-raised)' }}
                    >
                        <TabsTrigger value="file" className="text-sm">
                            {gp.title}
                        </TabsTrigger>
                        <TabsTrigger value="track" className="text-sm">
                            Track status
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="file">
                        <FileGrievanceWizard
                            onFiled={(ref, contact) => {
                                setPrefillRef(ref);
                                setPrefillContact(contact);
                                setTab('track');
                            }}
                        />
                    </TabsContent>

                    <TabsContent value="track">
                        <TrackGrievancePanel
                            prefillRef={prefillRef}
                            prefillContact={prefillContact}
                        />
                    </TabsContent>
                </Tabs>
            )}

            <div
                className="mt-10 flex items-center justify-center gap-2 text-xs"
                style={{ color: 'var(--text-secondary)' }}
            >
                <ShieldCheck className="h-3.5 w-3.5" />
                Your information is kept confidential and only shared with the
                office handling your case.
            </div>
        </section>
    );
}

function GrievanceHub() {
    return (
        <GrievanceMetaProvider>
            <GrievanceHubContent />
        </GrievanceMetaProvider>
    );
}

export default function FileGrievancePage() {
    return (
        <PageShell>
            <NavBar />
            <main id="main-content" tabIndex={-1}>
                <GrievanceHub />
            </main>
            <Footer />
        </PageShell>
    );
}
