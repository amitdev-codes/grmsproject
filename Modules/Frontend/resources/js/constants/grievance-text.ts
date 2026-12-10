export const DEFAULT_GRIEVANCE_TEXT = {
    eyebrow: 'File a grievance',
    title: 'File a grievance',
    sub: 'Try to resolve your concern informally first. If it remains unresolved, submit it through the helpdesk.',
    steps: [
        'Category & details',
        'Location',
        'Prior actions',
        'Attachments',
        'Contact',
        'Review',
    ],
    acknowledgment:
        'I confirm the information provided is true to the best of my knowledge.',
    consentRequired:
        'Please acknowledge that the information provided is true before submitting.',
    // ...paste the rest of your existing keys here...
};

export type GrievanceText = typeof DEFAULT_GRIEVANCE_TEXT & Record<string, any>;
