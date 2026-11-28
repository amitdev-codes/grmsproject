import type {
    SetField,
    SubmitFields,
} from '@modules/Frontend/types/grievance-form';
import { useCallback, useState } from 'react';

export const initialGrievanceForm: SubmitFields = {
    category_id: null,
    district_id: null,
    description: '',
    location_description: '',
    incident_date: '',
    people_involved: '',
    requested_resolution: '',
    latitude: '',
    longitude: '',
    metadata: {},
    is_anonymous: false,
    contact_phone: '',
    contact_email: '',
    complainant_title: '',
    complainant_first_name: '',
    complainant_surname: '',
    complainant_address: '',
    complainant_postcode: '',
    complainant_mobile_phone: '',
    preferred_contact_method: '',
    informal_resolution_attempted: null,
    informal_resolution_details: '',
    is_previously_lodged: null,
    previous_grievance_details: '',
    lodged_with_other_agency: null,
    other_agency_name: '',
    source_grievance_reference: '',
    complainant_acknowledged: false,
    ai_duplicate_check_consent: false,
    complainant_signature_name: '',
    complainant_signature_date: '',
};

export function useGrievanceForm(initial: Partial<SubmitFields> = {}) {
    const [form, setForm] = useState<SubmitFields>({
        ...initialGrievanceForm,
        ...initial,
    });

    const setField: SetField = useCallback(
        (key, value) => setForm((current) => ({ ...current, [key]: value })),
        [],
    );

    /** Set several fields at once (e.g. latitude + longitude from the map). */
    const setFields = useCallback(
        (patch: Partial<SubmitFields>) =>
            setForm((current) => ({ ...current, ...patch })),
        [],
    );

    const setMetadata = useCallback(
        (key: string, value: string) =>
            setForm((current) => ({
                ...current,
                metadata: { ...current.metadata, [key]: value },
            })),
        [],
    );

    const reset = useCallback(() => setForm(initialGrievanceForm), []);

    return { form, setField, setFields, setMetadata, reset };
}
