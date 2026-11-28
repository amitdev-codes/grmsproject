import type { SubmitFields } from '@modules/Frontend/types/grievance-form';

export const MIN_DESCRIPTION_LENGTH = 20;

export interface StepValidationOptions {
    filesValid: boolean;
}

const filled = (v: string) => v.trim().length > 0;
const validLesothoPhone = (v: string) =>
    /^\+266\s?[0-9]{8}$/.test(v.trim());

export function canProceed(
    step: number,
    f: SubmitFields,
    { filesValid }: StepValidationOptions,
): boolean {
    switch (step) {
        case 1:
            return Boolean(f.district_id && f.category_id);

        case 2:
            return f.description.trim().length >= MIN_DESCRIPTION_LENGTH;

        case 3:
            return (
                f.informal_resolution_attempted !== null &&
                (!f.informal_resolution_attempted ||
                    filled(f.informal_resolution_details)) &&
                f.is_previously_lodged !== null &&
                (!f.is_previously_lodged ||
                    filled(f.previous_grievance_details)) &&
                f.lodged_with_other_agency !== null &&
                (!f.lodged_with_other_agency || filled(f.other_agency_name))
            );

        case 4:
            return filesValid;

        case 5:
            return (
                f.is_anonymous ||
                (filled(f.complainant_title) &&
                    filled(f.complainant_first_name) &&
                    filled(f.complainant_address) &&
                    (filled(f.contact_phone) ||
                        filled(f.complainant_mobile_phone) ||
                        filled(f.contact_email)) &&
                    (!filled(f.contact_phone) ||
                        validLesothoPhone(f.contact_phone)) &&
                    (!filled(f.complainant_mobile_phone) ||
                        validLesothoPhone(f.complainant_mobile_phone)) &&
                    (!filled(f.contact_email) ||
                        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
                            f.contact_email.trim(),
                        )))
            );

        default:
            return true;
    }
}
