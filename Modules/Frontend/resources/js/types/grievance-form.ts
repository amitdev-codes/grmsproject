// Add these to your existing types (or keep this file and import from it).

export interface SubmitFields {
    category_id: number | null;
    district_id: number | null;
    description: string;
    location_description: string;
    incident_date: string;
    people_involved: string;
    requested_resolution: string;
    latitude: string;
    longitude: string;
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
    ai_duplicate_check_consent: boolean;
    complainant_signature_name: string;
    complainant_signature_date: string;
}

export type SetField = <K extends keyof SubmitFields>(
    key: K,
    value: SubmitFields[K],
) => void;

export interface StepProps {
    form: SubmitFields;
    setField: SetField;
}

export interface SimilarGrievanceMatch {
    category: string | null;
    district: string | null;
    incident_date: string | null;
    location_description: string | null;
}

export interface SubmissionConfirmation {
    trackingNumber: string;
    referenceNumber: string | null;
    slaDue: string;
}

export interface CaptchaConfig {
    provider?: 'local' | 'cloudflare_turnstile';
    site_key?: string;
    question?: string;
}
