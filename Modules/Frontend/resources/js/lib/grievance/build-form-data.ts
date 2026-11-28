import type { SubmitFields } from '@modules/Frontend/types/grievance-form';
import { getContactName } from './contact';

export function buildSubmitFormData(
    fields: SubmitFields,
    files: File[],
    captchaToken: string,
    similarGrievanceConfirmed: boolean,
): FormData {
    const form = new FormData();

    const append = (key: string, value: string | null | undefined) => {
        if (value) {
            form.append(key, value);
        }
    };
    const appendFlag = (key: string, value: boolean | null) => {
        if (value !== null) {
            form.append(key, value ? '1' : '0');
        }
    };

    if (fields.category_id !== null) {
        form.append('category_id', String(fields.category_id));
    }

    if (fields.district_id) {
        form.append('district_id', String(fields.district_id));
    }

    form.append('description', fields.description);
    appendFlag('complainant_acknowledged', fields.complainant_acknowledged);
    appendFlag('ai_duplicate_check_consent', fields.ai_duplicate_check_consent);
    appendFlag('similar_grievance_confirmed', similarGrievanceConfirmed);
    form.append(
        'complainant_signature_name',
        fields.complainant_signature_name,
    );
    form.append(
        'complainant_signature_date',
        fields.complainant_signature_date,
    );

    append('incident_date', fields.incident_date);
    append('people_involved', fields.people_involved);
    append('requested_resolution', fields.requested_resolution);
    append('location_description', fields.location_description);
    append('latitude', fields.latitude);
    append('longitude', fields.longitude);

    appendFlag('is_anonymous', fields.is_anonymous);
    appendFlag(
        'informal_resolution_attempted',
        fields.informal_resolution_attempted,
    );
    append('informal_resolution_details', fields.informal_resolution_details);
    appendFlag('is_previously_lodged', fields.is_previously_lodged);
    append('previous_grievance_details', fields.previous_grievance_details);
    appendFlag('lodged_with_other_agency', fields.lodged_with_other_agency);
    append('other_agency_name', fields.other_agency_name);
    append(
        'source_grievance_reference',
        fields.source_grievance_reference.toUpperCase(),
    );

    if (!fields.is_anonymous) {
        append('complainant_title', fields.complainant_title);
        append('complainant_first_name', fields.complainant_first_name);
        append('complainant_surname', fields.complainant_surname);
        append('complainant_address', fields.complainant_address);
        append('complainant_postcode', fields.complainant_postcode);
        append('complainant_mobile_phone', fields.complainant_mobile_phone);
        append('preferred_contact_method', fields.preferred_contact_method);
        append('contact_name', getContactName(fields));
        append('contact_phone', fields.contact_phone);
        append('contact_email', fields.contact_email);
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
