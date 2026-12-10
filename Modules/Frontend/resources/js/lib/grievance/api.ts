import type {
    CaptchaConfig,
    SimilarGrievanceMatch,
    SubmitFields,
} from '@modules/Frontend/types/grievance-form';
import type {
    ApiCategory,
    ApiDistrict,
    GrievanceMessageT,
    TrackedGrievance,
} from '@modules/Frontend/types/grievance';
import { buildSubmitFormData } from './build-form-data';
import { SimilarGrievanceConfirmationRequired } from './errors';

type ErrorBody = {
    message?: string;
    errors?: Record<string, string[]>;
    confirmation_required?: boolean;
} | null;

async function readErrorBody(res: Response): Promise<ErrorBody> {
    return (await res.json().catch(() => null)) as ErrorBody;
}

function errorMessage(body: ErrorBody, fallback: string): string {
    const validation = Object.values(body?.errors ?? {}).flat();

    return validation.length
        ? validation.join(' ')
        : (body?.message ?? fallback);
}

export function getCsrfToken(): string {
    const match = document.cookie.match(/XSRF-TOKEN=([^;]+)/);

    return match ? decodeURIComponent(match[1]) : '';
}

// ---------------------------------------------------------------------------
// Reference data
// ---------------------------------------------------------------------------

export async function fetchCategories(): Promise<ApiCategory[]> {
    const res = await fetch('/api/v1/grievance-categories');

    if (!res.ok) {
        throw new Error('Failed to load categories');
    }

    const json = await res.json();

    return json.data ?? json;
}

export async function fetchDistricts(): Promise<ApiDistrict[]> {
    const res = await fetch('/api/v1/districts');

    if (!res.ok) {
        throw new Error('Failed to load districts');
    }

    const json = await res.json();

    return json.data ?? json;
}

export async function fetchCaptchaConfig(): Promise<CaptchaConfig> {
    const res = await fetch('/grievances/captcha');

    if (!res.ok) {
        throw new Error('Unable to load verification');
    }

    return (await res.json()) as CaptchaConfig;
}

export async function suggestGrievanceCategory(
    description: string,
    signal?: AbortSignal,
): Promise<number> {
    const res = await fetch('/grievances/classify-category', {
        method: 'POST',
        headers: {
            'X-XSRF-TOKEN': getCsrfToken(),
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({ description }),
        signal,
    });

    if (!res.ok) {
        throw new Error(
            errorMessage(
                await readErrorBody(res),
                `Category suggestion failed with status ${res.status}.`,
            ),
        );
    }

    const result = (await res.json()) as { category_id?: number };

    if (
        typeof result.category_id !== 'number' ||
        !Number.isInteger(result.category_id)
    ) {
        throw new Error('The category suggestion response was invalid.');
    }

    return result.category_id;
}

// ---------------------------------------------------------------------------
// Filing
// ---------------------------------------------------------------------------

export async function submitGrievance(
    fields: SubmitFields,
    files: File[],
    captchaToken: string,
    similarGrievanceConfirmed: boolean,
): Promise<{
    tracking_number: string;
    reference_number: string | null;
    sla_due_at: string;
}> {
    const res = await fetch('/grievances/add', {
        method: 'POST',
        headers: {
            'X-XSRF-TOKEN': getCsrfToken(),
            Accept: 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
        },
        body: buildSubmitFormData(
            fields,
            files,
            captchaToken,
            similarGrievanceConfirmed,
        ),
    });

    if (!res.ok) {
        const body = await readErrorBody(res);

        if (res.status === 409 && body?.confirmation_required) {
            throw new SimilarGrievanceConfirmationRequired();
        }

        throw new Error(
            errorMessage(
                body,
                `Grievance submission failed with status ${res.status}.`,
            ),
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

export async function checkSimilarGrievances(
    fields: SubmitFields,
): Promise<SimilarGrievanceMatch[]> {
    const res = await fetch('/grievances/check-similar', {
        method: 'POST',
        headers: {
            'X-XSRF-TOKEN': getCsrfToken(),
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
            category_id: fields.category_id,
            district_id: fields.district_id,
            description: fields.description,
            requested_resolution: fields.requested_resolution,
            location_description: fields.location_description,
            incident_date: fields.incident_date || null,
            latitude: fields.latitude || null,
            longitude: fields.longitude || null,
            metadata: fields.metadata,
            ai_duplicate_check_consent: fields.ai_duplicate_check_consent,
        }),
    });

    if (!res.ok) {
        const body = await readErrorBody(res);

        throw new Error(
            errorMessage(
                body,
                `Similar grievance check failed with status ${res.status}.`,
            ),
        );
    }

    const json = (await res.json()) as {
        data?: { matches?: SimilarGrievanceMatch[] };
    };

    return json.data?.matches ?? [];
}

// ---------------------------------------------------------------------------
// Tracking
// ---------------------------------------------------------------------------

export async function trackGrievance(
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

        throw new Error(
            result?.message ?? 'No grievance matched those details.',
        );
    }

    const result = await res.json();

    return result.data ?? result;
}

/**
 * NOTE: this now THROWS on failure. The old version swallowed every error and
 * returned a fake "sent" message. Catch the error in MessageThread and show it.
 */
export async function sendCitizenMessage(
    trackingNumber: string,
    body: string,
    contact: string,
): Promise<GrievanceMessageT> {
    const res = await fetch(
        `/grievances/${encodeURIComponent(trackingNumber)}/messages`,
        {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                'X-XSRF-TOKEN': getCsrfToken(),
                'X-Requested-With': 'XMLHttpRequest',
            },
            body: JSON.stringify({ body, contact }),
        },
    );

    if (!res.ok) {
        throw new Error(
            errorMessage(
                await readErrorBody(res),
                'Your message could not be sent.',
            ),
        );
    }

    const json = await res.json();

    return json.data ?? json;
}

export async function submitSatisfaction(
    trackingNumber: string,
    satisfied: boolean,
    contact: string,
): Promise<{
    satisfaction: 'satisfied' | 'not_satisfied';
    recorded_at: string;
}> {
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
