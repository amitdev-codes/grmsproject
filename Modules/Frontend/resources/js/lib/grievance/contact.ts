import type { SubmitFields } from '@modules/Frontend/types/grievance-form';

export function getContactName(
    f: Pick<SubmitFields, 'complainant_first_name' | 'complainant_surname'>,
): string {
    return [f.complainant_first_name, f.complainant_surname]
        .filter(Boolean)
        .join(' ');
}

/** The contact value the tracking endpoint needs for a named grievance. */
export function getTrackingContact(f: SubmitFields): string {
    if (f.is_anonymous) {
        return '';
    }

    if (f.preferred_contact_method === 'mobile') {
        return f.complainant_mobile_phone.trim() || f.contact_phone.trim();
    }

    return (
        f.contact_phone.trim() ||
        f.complainant_mobile_phone.trim() ||
        f.contact_email.trim()
    );
}

export function getPreferredContactMethodKey(
    method: string,
): 'mobile' | 'phone' | 'letter' | 'email' | null {
    return method === 'mobile' ||
        method === 'phone' ||
        method === 'letter' ||
        method === 'email'
        ? method
        : null;
}
