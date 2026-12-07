// constants/contact.ts
import { ContactFormState } from '@modules/Frontend/types/contact';

export const DEFAULT_COORDS = { latitude: -29.3167, longitude: 27.4833 };
export const CONTACT_ENDPOINT = '/api/v1/contact';
export const INITIAL_FORM: ContactFormState = {
    name: '',
    email: '',
    mobile: '',
    subject: '',
    message: '',
    website: '',
};
