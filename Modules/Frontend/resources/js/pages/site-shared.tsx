import AppLogoIcon from '@/components/app-logo-icon';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Link, router, usePage } from '@inertiajs/react';
import { Menu, X, Sun, Moon } from 'lucide-react';
import React, {
    createContext,
    useContext,
    useEffect,
    useState,
} from 'react';
import { route } from 'ziggy-js';
import '@/../css/grms-site.css';

export { AppLogoIcon };
export const PRODUCT_NAME = 'GRMS';
export const SYSTEM_FULL_NAME_EN = 'Grievance Redressal Management System';
export const SYSTEM_FULL_NAME_ST = 'Tsamaiso ea ho Rarolla Litletlebo';
export const AUTHORITY = 'Roads Directorate · Government of Lesotho';

function splitProjectTitle(projectName: string) {
    const match = /^(.*?)\s+(Management System)$/i.exec(projectName.trim());

    return match
        ? { firstLine: match[1], secondLine: match[2] }
        : { firstLine: projectName, secondLine: '' };
}

export interface ApplicationSettings {
    project_name?: string | null;
    project_slug?: string | null;
    short_name?: string | null;
    tagline?: string | null;
    description?: string | null;
    theme?: 'default' | 'roads';
    logo_url?: string | null;
    logo_path?: string | null;
    favicon_path?: string | null;
    email?: string | null;
    phone?: string | null;
    whatsapp?: string | null;
    address_line?: string | null;
    latitude?: number | string | null;
    longitude?: number | string | null;
    support_hours?: string | null;
    footer_text?: string | null;
    social_links?: Record<string, string | null> | null;
    seo_title?: string | null;
    seo_description?: string | null;
    seo_keywords?: string | null;
    seo_meta?: Record<string, string | null> | null;
    default_locale?: string | null;
    privacy_policy_url?: string | null;
    terms_url?: string | null;
    site_total?: number | null;
}

export interface PublicFaq {
    id: number;
    question: string;
    answer: string;
    sort_order: number;
}

export interface MonthlyGrievanceStat {
    month: string;
    received: number;
    resolved: number;
}

export interface StatusGrievanceStat {
    key: 'statusResolved' | 'statusInProgress' | 'statusPending' | string;
    value: number;
}

export interface LandingStats {
    monthly: MonthlyGrievanceStat[];
    status: StatusGrievanceStat[];
    resolutionRate: number;
    total: number;
}

export function useApplicationSettings(): ApplicationSettings {
    const page = usePage();

    return (
        (page.props.applicationSettings as ApplicationSettings | undefined) ??
        {}
    );
}

export function useFaqs(): PublicFaq[] {
    const page = usePage();

    return (page.props.faqs as PublicFaq[] | undefined) ?? [];
}

export function useLandingStats(): LandingStats | undefined {
    const page = usePage();

    return page.props.landingStats as LandingStats | undefined;
}

// Routes — point these at your real Laravel routes.
export const LOGIN_URL = route('login');
export const FILE_GRIEVANCE_URL = route('file-grievance');
export const VOICE_GRIEVANCE_URL = route('voice-grievance.create');
export const HOME_URL = route('home');
export const FAQ_URL = route('faq');
export const CONTACT_URL = route('contact');

export type IconType = React.ComponentType<{
    className?: string;
    style?: React.CSSProperties;
}>;

// ---------- Theme ----------
//
// These read/write the SAME localStorage keys ('appearance' and
// 'color-theme') that resources/js/hooks/use-appearance.tsx uses for the
// post-login app. That's what keeps a choice made here and a choice made
// in the app in sync with each other across page loads.

export type Theme = 'light' | 'dark';
export type ColorTheme = 'default' | 'roads';

export const ThemeContext = createContext<{ theme: Theme; toggle: () => void }>(
    {
        theme: 'light',
        toggle: () => {},
    },
);
export const useTheme = () => useContext(ThemeContext);

export const ColorThemeContext = createContext<{
    colorTheme: ColorTheme;
    toggle: () => void;
}>({
    colorTheme: 'default',
    toggle: () => {},
});
export const useColorTheme = () => useContext(ColorThemeContext);

const prefersDarkOS = (): boolean =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;

const getInitialTheme = (): Theme => {
    if (typeof window === 'undefined') {
        return 'light';
    }

    const stored = localStorage.getItem('appearance'); // 'light' | 'dark' | 'system' | null

    if (stored === 'dark') {
        return 'dark';
    }

    if (stored === 'light') {
        return 'light';
    }

    return prefersDarkOS() ? 'dark' : 'light'; // 'system' or unset
};

const persist = (name: string, value: string): void => {
    if (typeof window === 'undefined') {
        return;
    }

    localStorage.setItem(name, value);
    document.cookie = `${name}=${value};path=/;max-age=${365 * 24 * 60 * 60};SameSite=Lax`;
};

// ---------- Language ----------

export type Lang = 'en' | 'st';

function getInitialLanguage(fallback: unknown): Lang {
    if (fallback === 'en' || fallback === 'st') {
        return fallback;
    }

    if (typeof window !== 'undefined') {
        const saved = window.localStorage.getItem('locale');

        if (saved === 'en' || saved === 'st') {
            return saved;
        }
    }

    return 'en';
}

export interface Translations {
    funding: string;
    nav: {
        product: string;
        howItWorks: string;
        whoItsFor: string;
        security: string;
        faqs: string;
        contact: string;
        signIn: string;
        fileGrievance: string;
    };
    hero: {
        eyebrow: string;
        headline: string[];
        sub: string;
        ctaPrimary: string;
        ctaSecondary: string;
        trust: string;
    };
    ticket: {
        stages: string[];
        sla: string;
        day: string;
        resolvedStamp: string;
        title: string;
        meta: string;
        dept: string;
    };
    chart: {
        heading: string;
        sub: string;
        note: string;
        legendReceived: string;
        legendResolved: string;
        trendHeading: string;
        statusHeading: string;
        ratioHeading: string;
        statusResolved: string;
        statusInProgress: string;
        statusPending: string;
        unresolved: string;
        resolvedLabel: string;
    };
    problem: {
        heading: string;
        withoutTitle: string;
        withTitle: string;
        rows: { old: string; grms: string }[];
    };
    features: {
        heading: string;
        sub: string;
        items: { title: string; desc: string }[];
    };
    how: { heading: string; steps: { title: string; desc: string }[] };
    audiences: { heading: string; tabs: { label: string; points: string[] }[] };
    security: { heading: string; items: { title: string; desc: string }[] };
    cta: { heading: string; sub: string; button: string };
    combobox: {
        placeholder: string;
        searchPlaceholder: string;
        emptyText: string;
    };
    faqPage: {
        eyebrow: string;
        title: string;
        sub: string;
        items: { q: string; a: string }[];
    };
    contactPage: {
        eyebrow: string;
        title: string;
        sub: string;
        addressTitle: string;
        addressLines: string[];
        phoneLabel: string;
        phone: string;
        emailLabel: string;
        email: string;
        hoursLabel: string;
        hours: string;
        formHeading: string;
        fields: {
            name: string;
            email: string;
            mobile: string;
            subject: string;
            message: string;
        };
        submit: string;
        submitted: string;
    };
    footer: {
        tagline: string;
        colProduct: string;
        colProject: string;
        colContact: string;
        about: string;
        fundingLong: string;
        totalSiteVisits: string;
    };
    auth: {
        login: {
            headTitle: string;
            title: string;
            subtitle: string;
            emailLabel: string;
            passwordLabel: string;
            forgotPassword: string;
            rememberMe: string;
            submit: string;
            noAccount: string;
            signUp: string;
        };
        register: {
            headTitle: string;
            title: string;
            subtitle: string;
            nameLabel: string;
            emailLabel: string;
            passwordLabel: string;
            confirmPasswordLabel: string;
            submit: string;
            haveAccount: string;
            signIn: string;
        };
    };
    grievancePage: {
        eyebrow: string;
        title: string;
        sub: string;
        steps: string[];
        category: string;
        selectAbout: string;
        aiCategoryHelp: string;
        manualCategoryHelp: string;
        sensitive: string;
        sensitiveCase: string;
        selectedCategory: string;
        where: string;
        district: string;
        divisionOptional: string;
        loadingDivisions: string;
        chooseDistrict: string;
        happened: string;
        dictate: string;
        stopDictation: string;
        speechListening: string;
        speechHint: string;
        speechUnsupported: string;
        speechError: string;
        locationLabel: string;
        gisCoordinates: string;
        currentLocation: string;
        attachments: string;
        contactQuestion: string;
        shareContact: string;
        anonymous: string;
        fullName: string;
        yourName: string;
        phone: string;
        phonePlaceholder: string;
        email: string;
        emailPlaceholder: string;
        reviewTitle: string;
        security: string;
        securityReminder: string;
        securityReminderDetail: string;
        back: string;
        continue: string;
        submit: string;
        submitting: string;
        received: string;
        track: string;
        describePlaceholder: string;
        moreCharsNeeded: string;
        detailsReady: string;
        locationManual: string;
        locationExample: string;
        latitude: string;
        longitude: string;
        gisPicker: string;
        earlierGrievance: string;
        earlierReferencePlaceholder: string;
        personalDetails: string;
        contactDetails: string;
        titleLabel: string;
        firstName: string;
        surname: string;
        address: string;
        postcode: string;
        mobile: string;
        preferredContactMethod: string;
        selectContactMethod: string;
        letter: string;
        informalResolutionQuestion: string;
        informalResolutionDetails: string;
        informalDetailsPlaceholder: string;
        previousGrievanceQuestion: string;
        previousGrievanceDetails: string;
        previousDetailsPlaceholder: string;
        otherAgencyQuestion: string;
        otherAgencyDetails: string;
        otherAgencyPlaceholder: string;
        yes: string;
        no: string;
        whenHappened: string;
        whoInvolved: string;
        peopleInvolvedPlaceholder: string;
        requestedResolution: string;
        requestedResolutionPlaceholder: string;
        privacyNoticeTitle: string;
        privacyNotice: string;
        whatHappensNextTitle: string;
        whatHappensNext: string;
        acknowledgment: string;
        followUpContact: string;
        noFollowUp: string;
        contactInfoHelp: string;
        keepReference: string;
        targetResponseBy: string;
        trackThisGrievance: string;
        fileAnother: string;
        trackingContactLabel: string;
        trackingContactHelp: string;
    };
    voicePage: {
        title: string;
        description: string;
        instructions: string;
        language: string;
        startRecording: string;
        stopRecording: string;
        recordAgain: string;
        chooseAudio: string;
        selectedAudio: string;
        phone: string;
        phoneHelp: string;
        submit: string;
        submitting: string;
        recording: string;
        microphoneError: string;
        fileError: string;
        languageEnglish: string;
        languageSesotho: string;
        languageZulu: string;
        languageXhosa: string;
        languageOther: string;
        receivedTitle: string;
        receivedDescription: string;
        reference: string;
        keepReference: string;
        backHome: string;
        privacy: string;
    };
}

export const translations: Record<Lang, Translations> = {
    en: {
        funding:
            'Developed under the Lesotho Integrated Transport, Trade and Logistics (LITTL) Project — funded by the Government of Lesotho and the International Development Association (IDA), World Bank Group.',
        nav: {
            product: 'Product',
            howItWorks: 'How it works',
            whoItsFor: "Who it's for",
            security: 'Security',
            faqs: 'FAQs',
            contact: 'Contact us',
            signIn: 'Sign in',
            fileGrievance: 'File a grievance',
        },
        hero: {
            eyebrow: 'Roads Directorate · Grievance Redress Management System',
            headline: [
                'Every grievance travels a clear road',
                'to resolution.',
            ],
            sub: `${PRODUCT_NAME} gives the Roads Directorate one system to receive, route, track and close complaints from road users, communities and contractors along the LITTL corridor — with a record that stands up to review.`,
            ctaPrimary: 'File a grievance',
            ctaSecondary: 'See how it works',
            trust: 'Built for the LITTL Project — covering road works, land and resettlement queries, and contractor grievances.',
        },
        ticket: {
            stages: ['Filed', 'Acknowledged', 'Under review', 'Resolved'],
            sla: 'Target response: 5 working days',
            day: 'Day 3 of 5',
            resolvedStamp: 'Resolved',
            title: 'Pothole repair delayed on Mafeteng access road',
            meta: 'Filed by M. Ramabele · Category: Road maintenance',
            dept: 'Roads Directorate — Maseru district',
        },
        chart: {
            heading: 'Complaints and resolutions',
            sub: 'A running view of cases received against cases closed, month by month.',
            note: 'Live grievance data from the current year.',
            legendReceived: 'Received',
            legendResolved: 'Resolved',
            trendHeading: 'Cumulative trend (year to date)',
            statusHeading: 'Case status breakdown',
            ratioHeading: 'Resolution rate',
            statusResolved: 'Resolved',
            statusInProgress: 'In progress',
            statusPending: 'Pending',
            unresolved: 'Unresolved',
            resolvedLabel: 'Resolved',
        },
        problem: {
            heading: 'The gap between a complaint and a resolution',
            withoutTitle: 'Without a system',
            withTitle: `With ${PRODUCT_NAME}`,
            rows: [
                {
                    old: 'Complaints arrive by phone, letter, site visit or word of mouth — with no shared record.',
                    grms: 'One intake, one case number, one accountable officer.',
                },
                {
                    old: 'Sensitive matters, like safety or conduct concerns, get handled the same way as routine queries.',
                    grms: 'Sensitive and confidential cases follow a restricted, separate channel.',
                },
                {
                    old: 'No consolidated record for project supervision or World Bank review.',
                    grms: 'Every status change is timestamped, exportable, and audit-ready.',
                },
            ],
        },
        features: {
            heading: 'What runs underneath the case number',
            sub: 'Six parts that turn a complaint into a closed, defensible case.',
            items: [
                {
                    title: 'Multi-channel intake',
                    desc: 'Web, mobile app, SMS, a toll-free hotline, and suggestion boxes at site offices and community liaison points along the corridor.',
                },
                {
                    title: 'Rule-based routing',
                    desc: 'Cases route automatically by district, road section, or category to the right Roads Directorate officer.',
                },
                {
                    title: 'SLA and escalation engine',
                    desc: 'Response and resolution timers per category; unresolved cases escalate on their own.',
                },
                {
                    title: 'Confidential case handling',
                    desc: 'A restricted channel for sensitive reports — including GBV/SEA concerns — visible only to designated caseworkers.',
                },
                {
                    title: 'Immutable audit trail',
                    desc: "Every status change, note and reassignment is timestamped and can't be edited away.",
                },
                {
                    title: 'Analytics and safeguards reporting',
                    desc: 'Dashboards and exportable logs by district, road corridor, category and case age — ready for supervision missions.',
                },
            ],
        },
        how: {
            heading: `How a grievance moves through ${PRODUCT_NAME}`,
            steps: [
                {
                    title: 'Submit',
                    desc: 'By web, app, SMS, hotline or suggestion box; the complainant gets a case number instantly.',
                },
                {
                    title: 'Acknowledge',
                    desc: 'Receipt is confirmed within days, not weeks; the response clock starts.',
                },
                {
                    title: 'Categorize and route',
                    desc: 'The case is sorted by type — works, land, labour, or sensitive — and sent to the right officer.',
                },
                {
                    title: 'Investigate and resolve',
                    desc: 'The officer records findings and the action taken, with evidence attached.',
                },
                {
                    title: 'Close, feedback and appeal',
                    desc: 'The complainant confirms resolution or requests a review if unsatisfied.',
                },
            ],
        },
        audiences: {
            heading: 'Built for everyone the LITTL corridor touches',
            tabs: [
                {
                    label: 'Communities & road users',
                    points: [
                        'Report road safety hazards, construction disruption, or access issues near works sites.',
                        'Track a case without a trip to the Roads Directorate office.',
                        'Use the system in Sesotho or English, by phone or in person.',
                    ],
                },
                {
                    label: 'Land & resettlement',
                    points: [
                        'Route compensation and resettlement queries to the designated safeguards officer.',
                        "Link a case to the project's land acquisition and resettlement register.",
                        'Sensitive claims are handled on a restricted, confidential channel.',
                    ],
                },
                {
                    label: 'Contractors & workers',
                    points: [
                        'Log labour, payment and workplace-safety grievances separately from public complaints.',
                        'Anonymous reporting for sensitive concerns, including GBV/SEA.',
                        'Contractors can respond to and close cases assigned to their site.',
                    ],
                },
                {
                    label: 'Roads Directorate & oversight',
                    points: [
                        'One dashboard for caseworkers across districts and road sections.',
                        'Consolidated reporting for World Bank implementation support missions.',
                        'Exportable GRM logs for safeguards audits and project reviews.',
                    ],
                },
            ],
        },
        security: {
            heading: 'Every case stands up to scrutiny',
            items: [
                {
                    title: 'Role-based access',
                    desc: 'Officers see only the cases assigned to their district or role.',
                },
                {
                    title: 'Encrypted storage',
                    desc: 'Data is encrypted at rest and in transit, with restricted access for sensitive cases.',
                },
                {
                    title: 'Audit-ready exports',
                    desc: 'Generate timestamped case reports for supervision missions or safeguards review.',
                },
            ],
        },
        cta: {
            heading: 'Ready to give every complaint a case number?',
            sub: "File a grievance in minutes, or sign in to track a case you've already submitted.",
            button: 'File a grievance',
        },
        combobox: {
            placeholder: 'Select a category…',
            searchPlaceholder: 'Search categories…',
            emptyText: 'No categories found.',
        },
        faqPage: {
            eyebrow: 'Help centre',
            title: 'Frequently asked questions',
            sub: 'Answers about filing, tracking, and how the Roads Directorate handles your case.',
            items: [
                {
                    q: 'What counts as a grievance under the LITTL Project?',
                    a: 'Any complaint or concern about road works, land and resettlement, contractor conduct, or project impact — from a road user, community member, or worker.',
                },
                {
                    q: 'Can I report anonymously, especially for sensitive matters?',
                    a: 'Yes. Sensitive reports, including GBV/SEA concerns, can be filed anonymously through a restricted channel seen only by designated caseworkers.',
                },
                {
                    q: 'How are land and resettlement complaints handled?',
                    a: "They route directly to the safeguards officer and link to the project's land acquisition and resettlement register.",
                },
                {
                    q: 'Does the system work without a smartphone or internet access?',
                    a: 'Yes. Complaints can be filed by SMS, toll-free hotline, or in person at a site office or suggestion box.',
                },
                {
                    q: 'How does the World Bank review grievance data?',
                    a: 'Consolidated, exportable reports are available for implementation support missions and safeguards supervision.',
                },
                {
                    q: 'How long does it take to hear back after filing?',
                    a: "You'll receive an automatic acknowledgment within days, and a target response inside the SLA set for your complaint category.",
                },
            ],
        },
        contactPage: {
            eyebrow: 'Get in touch',
            title: 'Contact the Roads Directorate',
            sub: 'Reach us about a grievance, the LITTL Project, or a general enquiry.',
            addressTitle: 'Our office',
            addressLines: [
                'Roads Directorate',
                'Ministry of Public Works and Transport',
                'Maseru, Lesotho',
            ],
            phoneLabel: 'Phone',
            phone: '+266 XXXX XXXX',
            emailLabel: 'Email',
            email: 'grievances@roads.gov.ls',
            hoursLabel: 'Office hours',
            hours: 'Monday – Friday, 08:00 – 16:30',
            formHeading: 'Send us a message',
            fields: {
                name: 'Full name',
                email: 'Email address',
                mobile: 'Mobile number',
                subject: 'Subject',
                message: 'Message',
            },
            submit: 'Send message',
            submitted:
                "Thank you — your message has been sent. We'll respond within a few working days.",
        },
        footer: {
            tagline: SYSTEM_FULL_NAME_EN,
            colProduct: 'Product',
            colProject: 'Project',
            colContact: 'Contact',
            about: 'About the LITTL Project',
            fundingLong:
                'Developed under the Lesotho Integrated Transport, Trade and Logistics (LITTL) Project, funded by the Government of Lesotho and the International Development Association (IDA), World Bank Group.',
            totalSiteVisits: 'Site visits',
        },
        auth: {
            login: {
                headTitle: 'Log in',
                title: 'Log in to your account',
                subtitle: 'Enter your email and password below to log in',
                emailLabel: 'Email address',
                passwordLabel: 'Password',
                forgotPassword: 'Forgot your password?',
                rememberMe: 'Remember me',
                submit: 'Log in',
                noAccount: "Don't have an account?",
                signUp: 'Sign up',
            },
            register: {
                headTitle: 'Create an account',
                title: 'Create an account',
                subtitle: 'Enter your details below to create your account',
                nameLabel: 'Name',
                emailLabel: 'Email address',
                passwordLabel: 'Password',
                confirmPasswordLabel: 'Confirm password',
                submit: 'Create account',
                haveAccount: 'Already have an account?',
                signIn: 'Log in',
            },
        },
        grievancePage: {
            eyebrow: 'File a grievance',
            title: 'File a grievance',
            sub: 'If possible, try to resolve your concern informally first. If it remains unresolved, submit it here through the helpdesk.',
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
            divisionOptional: 'Division (optional)',
            loadingDivisions: 'Loading divisions...',
            chooseDistrict: 'Choose a district first to show divisions.',
            happened: 'Tell us what happened',
            dictate: 'Dictate',
            stopDictation: 'Stop dictation',
            speechListening: 'Listening... Speak clearly; your words will appear here.',
            speechHint: 'Use your microphone to dictate. Your browser may process the audio; review the text before submitting.',
            speechUnsupported: 'Speech recognition is not supported in this browser.',
            speechError: 'Speech input failed. Check microphone permission and your connection.',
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
            securityReminderDetail: 'Only share what is necessary. We do not ask for sensitive personal details beyond the information needed to review your case.',
            back: 'Back',
            continue: 'Continue',
            submit: 'Submit grievance',
            submitting: 'Submitting...',
            received: 'Grievance received',
            track: 'Track',
            describePlaceholder: 'Describe what happened, when, and who or what was involved. The more detail, the faster we can act.',
            moreCharsNeeded: '{count} more characters needed',
            detailsReady: 'Looks good',
            locationManual: 'Location / Address Description (Manual)',
            locationExample: 'e.g. Main North 1, near Ha Abia junction',
            latitude: 'Latitude',
            longitude: 'Longitude',
            gisPicker: 'Interactive GIS Map Picker (Click map to set pin)',
            earlierGrievance: 'Is this related to an earlier grievance?',
            earlierReferencePlaceholder: 'Earlier reference number, if known (e.g. GRM-2026-000001)',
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
            informalResolutionQuestion: 'Have you attempted to resolve the grievance informally?',
            informalResolutionDetails: 'If yes, provide details (e.g. when and with whom)',
            informalDetailsPlaceholder: 'When did you speak, and with whom?',
            previousGrievanceQuestion: 'Have you lodged a grievance about this issue before?',
            previousGrievanceDetails: 'If yes, when?',
            previousDetailsPlaceholder: 'When was it lodged? Include a reference number if known.',
            otherAgencyQuestion: 'Have you lodged your grievance with any other agency?',
            otherAgencyDetails: 'If yes, to whom?',
            otherAgencyPlaceholder: 'Name of the other agency',
            yes: 'Yes',
            no: 'No',
            whenHappened: 'When it happened',
            whoInvolved: 'Who was involved?',
            peopleInvolvedPlaceholder: 'Names or roles, if known',
            requestedResolution: 'What would you like to happen to resolve this?',
            requestedResolutionPlaceholder: 'Describe the action or outcome you are seeking',
            privacyNoticeTitle: 'Privacy notice',
            privacyNotice: 'The personal information and documents you provide will be used only to assist with your grievance and will be stored securely.',
            whatHappensNextTitle: 'What happens next',
            whatHappensNext: 'Your grievance will be allocated to an investigating officer, acknowledged within six working days, and you will be advised of the outcome in writing.',
            acknowledgment: 'I confirm that the information in this grievance is true and correct to the best of my knowledge.',
            followUpContact: "An officer can follow up and you'll get updates as your case moves.",
            noFollowUp: 'No follow-up messages, but your reference number still lets you check status.',
            contactInfoHelp: 'Provide a phone number, mobile number or email so an officer can reach you.',
            keepReference: "Keep this reference number safe. You'll need it to check the status of your case.",
            targetResponseBy: 'Target response by {date}.',
            trackThisGrievance: 'Track this grievance',
            fileAnother: 'File another',
            trackingContactLabel: 'Phone or email (named grievances only)',
            trackingContactHelp: 'For an anonymous grievance, leave this blank; your tracking number is enough. For a named grievance, enter the phone number or email used when filing.',
        },
        voicePage: {
            title: 'Lodge a grievance by voice',
            description: 'Record your concern in the language you are most comfortable speaking. A helpdesk officer will listen and help record it as a grievance.',
            instructions: 'Press Start recording, speak clearly, then press Stop recording. You can listen to your recording before sending it.',
            language: 'Language spoken',
            startRecording: 'Start recording',
            stopRecording: 'Stop recording',
            recordAgain: 'Record again',
            chooseAudio: 'Or choose an audio recording',
            selectedAudio: 'Recording selected',
            phone: 'Phone number (optional)',
            phoneHelp: 'Share a number only if you would like an officer to call you.',
            submit: 'Send my recording',
            submitting: 'Sending recording...',
            recording: 'Recording in progress',
            microphoneError: 'The microphone could not be started. Allow microphone access or choose an audio recording.',
            fileError: 'Choose a supported audio file no larger than 20 MB.',
            languageEnglish: 'English',
            languageSesotho: 'Sesotho',
            languageZulu: 'isiZulu',
            languageXhosa: 'isiXhosa',
            languageOther: 'Another language',
            receivedTitle: 'Your voice grievance has been received',
            receivedDescription: 'A helpdesk officer will listen to your recording and prepare an English version before filing the grievance.',
            reference: 'Your reference number',
            keepReference: 'Keep this number so you can refer to this recording if you contact the helpdesk.',
            backHome: 'Return to home',
            privacy: 'Your audio is stored privately and is only available to authorized helpdesk staff.',
        },
    },
    st: {
        funding:
            "E hlophisitsoe tlas'a Morero oa Lesotho Integrated Transport, Trade and Logistics (LITTL) — o tšehetsoang ke 'Muso oa Lesotho le International Development Association (IDA), sehlopha sa World Bank.",
        nav: {
            product: 'Sehlahiswa',
            howItWorks: 'Kamoo se sebetsang kateng',
            whoItsFor: 'Bao se etselitsoeng bona',
            security: "Ts'ireletso",
            faqs: 'Lipotso',
            contact: 'Ikopanye le rona',
            signIn: 'Kena',
            fileGrievance: 'Ngola tletlebo',
        },
        hero: {
            eyebrow: 'Roads Directorate · Tsamaiso ea ho Rarolla Litletlebo',
            headline: [
                "Tletlebo e 'ngoe le e 'ngoe e tsamaea",
                'tseleng e hlakileng ea tharollo.',
            ],
            sub: `${PRODUCT_NAME} e fa Roads Directorate tsamaiso e le 'ngoe ea ho amohela, ho romela, ho latela le ho koala litletlebo tsa basebelisi ba tsela, baahi le babeleki-boiketsong ba morero oa LITTL — e nang le tlaleho e emelang tlhahlobo.`,
            ctaPrimary: 'Ngola tletlebo',
            ctaSecondary: 'Bona kamoo se sebetsang kateng',
            trust: 'E entsoe bakeng sa Morero oa LITTL — e akaretsa mosebetsi oa litsela, lipotso tsa mobu le ho tlosoa, le litletlebo tsa babeleki-boiketsong.',
        },
        ticket: {
            stages: [
                'E kentsoe',
                'E amohetsoe',
                'E hlahlojoa',
                'E rarollotsoe',
            ],
            sla: 'Sepheo sa karabo: matsatsi a 5 a mosebetsi',
            day: 'Letsatsi la 3 ho tsoa ho 5',
            resolvedStamp: 'E rarollotsoe',
            title: 'Ho lokisoa ha likoti tseleng ea Mafeteng ho liehile',
            meta: 'E kentsoe ke M. Ramabele · Sehlopha: Tlhokomelo ea litsela',
            dept: 'Roads Directorate — Setereke sa Maseru',
        },
        chart: {
            heading: 'Litletlebo le Tharollo',
            sub: 'Pono ea linyeoe tse amohetsoeng khahlanong le tse koetsoeng, khoeli le khoeli.',
            note: 'Ke data ea nnete ea litletlebo tsa selemo sena.',
            legendReceived: 'Tse amohetsoeng',
            legendResolved: 'Tse rarolotsoeng',
            trendHeading: 'Tšusumetso e kopantsoeng (selemong sena)',
            statusHeading: 'Boemo ba linyeoe',
            ratioHeading: 'Sekhahla sa tharollo',
            statusResolved: 'Tse rarolotsoeng',
            statusInProgress: 'Tsa tsoelang pele',
            statusPending: 'Tse emetseng',
            unresolved: 'Tse sa rarolloang',
            resolvedLabel: 'Tse rarolotsoeng',
        },
        problem: {
            heading: 'Sekhala pakeng tsa tletlebo le tharollo',
            withoutTitle: 'Ntle le tsamaiso',
            withTitle: `Ka ${PRODUCT_NAME}`,
            rows: [
                {
                    old: 'Litletlebo li fihla ka mohala, lengolo, ketelo ea sebaka kapa ka lentsoe — ntle le tlaleho e arolelanoang.',
                    grms: "Kamohelo e le 'ngoe, nomoro e le 'ngoe ea nyeoe, moofisiri a ikarabellang.",
                },
                {
                    old: "Litaba tse bohlokoa, joalo ka ts'ireletso kapa boitšoaro, li tšoaroa ka tsela e ts'oanang le lipotso tse tloaelehileng.",
                    grms: 'Linyeoe tse bohlokoa li tsamaisoa ka mocha o arohaneng, o sirelelitsoeng.',
                },
                {
                    old: 'Ha ho na tlaleho e kopantsoeng bakeng sa tlhahlobo ea morero kapa ea World Bank.',
                    grms: "Phetoho e 'ngoe le e 'ngoe e na le nako, e ntšoa e le tlaleho, 'me e loketse tlhahlobo.",
                },
            ],
        },
        features: {
            heading: "Se sebetsang ka tlas'a nomoro ea nyeoe",
            sub: 'Likarolo tse tšeletseng tse fetolang tletlebo hore e be nyeoe e koetsoeng ka nepo.',
            items: [
                {
                    title: 'Kamohelo ka litsela tse ngata',
                    desc: 'Webosaete, app, SMS, mohala oa mahala, le mabokose a litletlebo liofising tsa sebaka le libakeng tsa boahi tsa morero.',
                },
                {
                    title: 'Tsamaiso ea melao ea ho romela',
                    desc: 'Linyeoe li ea liofising tse nepahetseng ho latela setereke, karolo ea tsela, kapa sehlopha ka boiketsetso.',
                },
                {
                    title: 'Nako e beiloeng le tsamaiso ea ho phahamisa',
                    desc: 'Nako ea karabo le tharollo e behiloe sehlopha se seng le se seng; linyeoe tse sa rarolloang li nyoloha ka boiketsetso.',
                },
                {
                    title: "Ts'ebetso ea linyeoe tse sirelelitsoeng",
                    desc: 'Mocha o arohaneng bakeng sa litlaleho tse bohlokoa — ho kenyeletsoa lipotso tsa GBV/SEA — o bonoang feela ke basebetsi ba khethiloeng.',
                },
                {
                    title: 'Tlaleho e sa fetoheng',
                    desc: "Phetoho e 'ngoe le e 'ngoe, tlhaloso le phetiso li ngoliloe 'me li ke ke tsa fetoloa.",
                },
                {
                    title: "Tlhahlobo le litlaleho tsa ts'ireletso",
                    desc: 'Dashboard le litlaleho tse ntšoang ka setereke, karolo ea tsela, sehlopha le nako — tse loketseng maeto a tlhahlobo.',
                },
            ],
        },
        how: {
            heading: `Kamoo tletlebo e tsamaeang ka ${PRODUCT_NAME}`,
            steps: [
                {
                    title: 'Romela',
                    desc: 'Ka webosaete, app, SMS, mohala kapa lebokose la litletlebo; moetseletsi o fumana nomoro ea nyeoe hang-hang.',
                },
                {
                    title: 'Amohela',
                    desc: 'Kamohelo e netefatsoa ka matsatsi, eseng libeke; nako ea karabo e qala.',
                },
                {
                    title: 'Arola le ho romela',
                    desc: 'Nyeoe e aroloa ka mofuta — mosebetsi, mobu, basebetsi, kapa e sa tšoaneleng — mme e romelloa moofisiri ea nepahetseng.',
                },
                {
                    title: 'Hlahloba le ho rarolla',
                    desc: 'Moofisiri o ngola liphuputso le liketso tse entsoeng, hammoho le bopaki.',
                },
                {
                    title: 'Koala, tlaleho le boipiletso',
                    desc: 'Moetseletsi o netefatsa tharollo kapa o kopa tlhahlobo ha a sa khotsofala.',
                },
            ],
        },
        audiences: {
            heading: 'E entsoe bakeng sa bohle ba amanang le morero oa LITTL',
            tabs: [
                {
                    label: 'Baahi le basebelisi ba tsela',
                    points: [
                        "Tlaleha likotsi tsa polokeho tseleng, ts'itiso ea kaho, kapa mathata a phihlello haufi le libaka tsa mosebetsi.",
                        'Latela nyeoe ntle le ho ea ofising ea Roads Directorate.',
                        'Sebelisa tsamaiso ka Sesotho kapa Senyesemane, ka mohala kapa ka sebele.',
                    ],
                },
                {
                    label: 'Mobu le ho tlosoa',
                    points: [
                        "Romela lipotso tsa tefo le ho tlosoa moofisiring ea ts'ireletso ea khethiloeng.",
                        'Hokahanya nyeoe le lengolo la morero la ho fumana mobu le ho tlosoa.',
                        'Litletlebo tse bohlokoa li tšoaroa ka mocha o arohaneng, o sirelelitsoeng.',
                    ],
                },
                {
                    label: 'Babeleki-boiketsong le basebetsi',
                    points: [
                        "Ngola litletlebo tsa basebetsi, tefo le ts'ireletso mosebetsing ka thoko ho tse tsoang ho sechaba.",
                        'Tlaleho e sa tsejoeng bakeng sa litaba tse bohlokoa, ho kenyeletsoa GBV/SEA.',
                        'Babeleki-boiketsong ba ka araba le ho koala linyeoe tse abetsoeng sebaka sa bona.',
                    ],
                },
                {
                    label: 'Roads Directorate le tlhahlobo',
                    points: [
                        "Dashboard e le 'ngoe bakeng sa basebetsi mererong yohle le litereke.",
                        "Tlaleho e kopantsoeng bakeng sa maeto a tšehetso ea ts'ebetsong ea World Bank.",
                        "Litlaleho tse ntšoang bakeng sa tlhahlobo ea ts'ireletso le ea morero.",
                    ],
                },
            ],
        },
        security: {
            heading: "Nyeoe e 'ngoe le e 'ngoe e emela tlhahlobo",
            items: [
                {
                    title: 'Phihlello e ipapisitseng le boemo',
                    desc: 'Liofisiri li bona feela linyeoe tse abetsoeng setereke kapa mosebetsi oa bona.',
                },
                {
                    title: 'Polokelo e sirelelitsoeng',
                    desc: "Data e sirelelitsoe ha e le sebakeng le ha e tsamaea, 'me linyeoe tse bohlokoa li na le phihlello e fokolang.",
                },
                {
                    title: 'Litlaleho tse loketseng tlhahlobo',
                    desc: "Hlahisa litlaleho tsa linyeoe tse nang le nako bakeng sa maeto a tšehetso kapa tlhahlobo ea ts'ireletso.",
                },
            ],
        },
        cta: {
            heading:
                "Na u loketse ho fa tletlebo e 'ngoe le e 'ngoe nomoro ea nyeoe?",
            sub: 'Ngola tletlebo ka metsotso, kapa u kene ho latela nyeoe eo u seng u e ile ua e romela.',
            button: 'Ngola tletlebo',
        },
        combobox: {
            placeholder: 'Khethaa khonopo…',
            searchPlaceholder: 'Karoha khonopo…',
            emptyText: 'Ha u khone u kopa konopo.',
        },
        faqPage: {
            eyebrow: 'Setsi sa thuso',
            title: 'Lipotso tse botsoang khafetsa',
            sub: 'Likarabo ka ho ngola, ho latela, le kamoo Roads Directorate e tsamaisang nyeoe ea hau kateng.',
            items: [
                {
                    q: "Ke eng se balloang tletlebo tlas'a Morero oa LITTL?",
                    a: 'Tletlebo leha e le efe mabapi le mosebetsi oa tsela, mobu le ho tlosoa, boitšoaro ba babeleki-boiketsong, kapa liphello tsa morero — ho tsoa ho mosebelisi oa tsela, moahi, kapa mosebetsi.',
                },
                {
                    q: 'Na nka tlaleha ntle le ho tsejoa, haholo bakeng sa litaba tse bohlokoa?',
                    a: 'E, ho joalo. Litlaleho tse bohlokoa, ho kenyeletsoa GBV/SEA, li ka romelloa ka mocha o sirelelitsoeng, o bonoang feela ke basebetsi ba khethiloeng.',
                },
                {
                    q: 'Litletlebo tsa mobu le ho tlosoa li tšoaroa joang?',
                    a: "Li romelloa ka ho toba ho moofisiri oa ts'ireletso 'me li hokahantsoe le lengolo la morero la ho fumana mobu le ho tlosoa.",
                },
                {
                    q: 'Na tsamaiso e sebetsa ntle le founo e bohlale kapa inthanete?',
                    a: 'E, ho joalo. Litletlebo li ka romelloa ka SMS, mohala oa mahala, kapa ka sebele ofising ea sebaka kapa lebokoseng la litletlebo.',
                },
                {
                    q: 'World Bank e hlahloba data ea litletlebo joang?',
                    a: "Litlaleho tse kopantsoeng, tse ntšoang, li fumaneha bakeng sa maeto a tšehetso ea ts'ebetso le tlhahlobo ea ts'ireletso.",
                },
                {
                    q: 'Ho nka nako e kae ho fumana karabo kamora ho ngola?',
                    a: "U tla fumana kamohelo ea boiketsetso ka matsatsi, le sepheo sa karabo ka tlas'a nako e beiloeng bakeng sa sehlopha sa tletlebo ea hau.",
                },
            ],
        },
        contactPage: {
            eyebrow: 'Ikopanye le rona',
            title: 'Ikopanye le Roads Directorate',
            sub: 'Re fihlele ka tletlebo, ka Morero oa LITTL, kapa ka potso e akaretsang.',
            addressTitle: 'Ofisi ea rona',
            addressLines: [
                'Roads Directorate',
                'Ministry of Public Works and Transport',
                'Maseru, Lesotho',
            ],
            phoneLabel: 'Mohala',
            phone: '+266 XXXX XXXX',
            emailLabel: 'Imeile',
            email: 'grievances@roads.gov.ls',
            hoursLabel: 'Nako tsa ofisi',
            hours: 'Mantaha – Labohlano, 08:00 – 16:30',
            formHeading: 'Re romelle molaetsa',
            fields: {
                name: 'Lebitso le felletseng',
                email: 'Aterese ea imeile',
                mobile: 'Nomoro ea mohala',
                subject: 'Sehlooho',
                message: 'Molaetsa',
            },
            submit: 'Romela molaetsa',
            submitted:
                "Kea leboha — molaetsa oa hau o romelitsoe. Re tla araba ka har'a matsatsi a seng makae a mosebetsi.",
        },
        footer: {
            tagline: SYSTEM_FULL_NAME_ST,
            colProduct: 'Sehlahiswa',
            colProject: 'Morero',
            colContact: 'Ikopanye',
            about: 'Ka Morero oa LITTL',
            fundingLong:
                "E hlophisitsoe tlas'a Morero oa Lesotho Integrated Transport, Trade and Logistics (LITTL), o tšehetsoang ke 'Muso oa Lesotho le International Development Association (IDA), sehlopha sa World Bank.",
            totalSiteVisits: 'Jithafo tsa pampiring',
        },
        auth: {
            login: {
                headTitle: 'Kena',
                title: "Kena ho ak'aonto ea hau",
                subtitle: 'Kenya imeile le password ea hau ho kena',
                emailLabel: 'Aterese ea imeile',
                passwordLabel: 'Password',
                forgotPassword: 'U lebetse password ea hau?',
                rememberMe: 'Nkgopotse',
                submit: 'Kena',
                noAccount: "Ha u na ak'aonto?",
                signUp: 'Ngodisa',
            },
            register: {
                headTitle: "Etsa ak'aonto",
                title: "Etsa ak'aonto",
                subtitle:
                    "Kenya lintlha tsa hau ka tlase ho theha ak'aonto ea hau",
                nameLabel: 'Lebitso',
                emailLabel: 'Aterese ea imeile',
                passwordLabel: 'Password',
                confirmPasswordLabel: 'Netefatsa password',
                submit: "Theha ak'aonto",
                haveAccount: "Na u se u na le ak'aonto?",
                signIn: 'Kena',
            },
        },
        grievancePage: {
            eyebrow: 'Ngola tletlebo',
            title: 'Ngola tletlebo',
            sub: 'Haeba ho khoneha, leka ho rarolla taba ka mokhoa o sa reroang pele. Haeba e sa rarolloe, e romele mona ka helpdesk.',
            steps: [
                'Sehlopha',
                'Lintlha',
                'Mehato e fetileng',
                'Lifaele',
                'Puisano',
                'Tlhahlobo',
            ],
            category: 'Taba ke efe?',
            selectAbout: 'Khetha hore tletlebo ea hau e mabapi le eng...',
            aiCategoryHelp:
                'Tlohela sehlopha se se na letho, AI e tla fana ka tlhahiso ho latela tlhaloso ha u romela.',
            manualCategoryHelp: 'Khetha sehlopha sa tletlebo ea hau.',
            sensitive: 'E hlokolosi',
            sensitiveCase: 'Nyeoe e hlokolosi',
            selectedCategory: 'Sehlopha se khethiloeng:',
            where: 'Sena se etsahetse hokae?',
            district: 'Setereke',
            divisionOptional: 'Karolo (boikhethelo)',
            loadingDivisions: 'Ho kenya likarolo...',
            chooseDistrict: 'Khetha setereke pele ho bontša likarolo.',
            happened: 'Re bolelle se etsahetseng',
            dictate: 'Bua',
            stopDictation: 'Emisa ho ngola ka lentsoe',
            speechListening: 'Re mametse... Bua ka ho hlaka; mantsoe a tla hlaha mona.',
            speechHint: 'Sebelisa maekrofono ho bua. Sebatli sa hau se ka sebetsa ka molumo; hlahloba mantsoe pele u romela.',
            speechUnsupported: 'Ho ngola ka lentsoe ha ho tšehetsoe ho sebatli sena.',
            speechError: 'Ho bua ha hoa atleha. Hlahloba tumello ea maekrofono le khokahanyo ea hau.',
            locationLabel: 'Sebaka / tlhaloso ea aterese',
            gisCoordinates: 'Likhokahanyo tsa GIS',
            currentLocation: 'Fumana sebaka sa hona joale',
            attachments: 'Kenya lifaele tse tšehetsang (boikhethelo)',
            contactQuestion: 'Re ka ikopanya le uena joang?',
            shareContact: 'Arolelana lintlha tsa ka tsa puisano',
            anonymous: 'Ngola ntle le ho tsejoa',
            fullName: 'Lebitso le felletseng',
            yourName: 'Lebitso la hao',
            phone: 'Mohala',
            phonePlaceholder: 'mohl. +266 5900 1234',
            email: 'Imeile',
            emailPlaceholder: 'mohl. lebitso@example.com',
            reviewTitle: 'Tlhahlobo',
            security: "Netefatso ea ts'ireletso",
            securityReminder: 'Khopotso ea tsireletso',
            securityReminderDetail: 'Arolelana feela seo re se hlokang. Ha re kope lintlha tse tebileng tsa botho ho feta tse hlokahalang ho hlahloba nyeoe ea hau.',
            back: 'Morao',
            continue: 'Tsoela pele',
            submit: 'Romela tletlebo',
            submitting: 'E romeloa...',
            received: 'Tletlebo e amohetsoe',
            track: 'Latela',
            describePlaceholder: 'Hlalosa se etsahetseng, neng, le hore na ke mang kapa eng e amehang. Ha ho na lintlha tse ngata, re ka sebetsa kapele.',
            moreCharsNeeded: 'Likarolo tse {count} li hlokeha hape',
            detailsReady: 'Ho looks good',
            locationManual: 'Sebaka / Tlhaloso ea Aterese (Ka letsoho)',
            locationExample: 'mohl. Main North 1, haufi le mateano a Ha Abia',
            latitude: 'Latitude',
            longitude: 'Longitude',
            gisPicker: 'Khetha Sebaka ka GIS (Tobetsa mmap ho beha pin)',
            earlierGrievance: 'Na ena e amana le tletlebo ea pele?',
            earlierReferencePlaceholder: 'Nomoro ea tšupiso ea pejana, haeba e tsejoa (mohl. GRM-2026-000001)',
            personalDetails: 'Lintlha tsa botho (ha li tlamehe)',
            contactDetails: 'Lintlha tsa puisano (ha li tlamehe)',
            titleLabel: 'Sehlooho',
            firstName: 'Lebitso',
            surname: 'Fane',
            address: 'Aterese',
            postcode: 'Khoutu ea poso',
            mobile: 'Nomoro ea selefouno',
            preferredContactMethod: 'Mokhoa oo u o ratang oa puisano',
            selectContactMethod: 'Khetha mokhoa oa puisano',
            letter: 'Lengolo',
            informalResolutionQuestion: 'Na u lekile ho rarolla tletlebo ka mokhoa o sa reroang?',
            informalResolutionDetails: 'Haeba ho joalo, fana ka lintlha (mohlala, neng le mang)',
            informalDetailsPlaceholder: 'U buile le mang, hona neng?',
            previousGrievanceQuestion: 'Na u kile ua kenya tletlebo ka taba ee pele?',
            previousGrievanceDetails: 'Haeba ho joalo, neng?',
            previousDetailsPlaceholder: 'E kentsoe neng? Kenya nomoro ea tšupiso haeba e tsejoa.',
            otherAgencyQuestion: 'Na u kentse tletlebo ena setsing se seng?',
            otherAgencyDetails: 'Haeba ho joalo, ke setsi sefe?',
            otherAgencyPlaceholder: 'Lebitso la setsi se seng',
            yes: 'Ee',
            no: 'Che',
            whenHappened: 'Nako eo e etsahetseng ka eona',
            whoInvolved: 'Ke mang ea neng a ameha?',
            peopleInvolvedPlaceholder: 'Mabitso kapa mesebetsi, haeba li tsejoa',
            requestedResolution: 'U ka rata hore ho etsoe eng ho rarolla taba ee?',
            requestedResolutionPlaceholder: 'Hlalosa ketso kapa sephetho seo u se batlang',
            privacyNoticeTitle: 'Tsebiso ea lekunutu',
            privacyNotice: 'Lintlha tsa botho le litokomane tseo u fanang ka tsona li tla sebelisoa feela ho u thusa ka tletlebo ea hau ’me li tla bolokoa ka tšireletso.',
            whatHappensNextTitle: 'Ho tla etsahala eng kamora moo',
            whatHappensNext: 'Tletlebo ea hau e tla fuoa ofisiri ea lipatlisiso, e amoheloe nakong ea matsatsi a tšeletseng a mosebetsi, ’me u tla tsebisoa ka sephetho ka lengolo.',
            acknowledgment: 'Ke tiisa hore lintlha tse fanoeng tletlebong ena ke ’nete ho latela tsebo ea ka.',
            followUpContact: 'Ofisiri e ka u lata mme u tla fumana liphatlalatso ha nyeoe ea hau e ntse e tsamaea.',
            noFollowUp: 'Ha ho melaetsa ea ho latela, empa nomoro ea hau ea tšupiso e ntse e u lumella ho sheba boemo.',
            contactInfoHelp: 'Fana ka nomoro ea mohala, selefouno kapa imeile e le hore ofisiri e ka u fihla.',
            keepReference: 'Boloka nomoro ena ea tšupiso ka bolokolohi. U tla e hloka ho sheba boemo ba nyeoe ea hau.',
            targetResponseBy: 'Karabo e lebisitsoeng ka {date}.',
            trackThisGrievance: 'Latela tletlebo ena',
            fileAnother: 'Ngola e ngoe',
            trackingContactLabel: 'Mohala kapa imeile (litletlebo tse nang le lebitso feela)',
            trackingContactHelp: 'Bakeng sa tletlebo e sa boleleng lebitso, siea sena se se na letho; nomoro ea tšupiso e lekane. Bakeng sa tletlebo e nang le lebitso, kenya mohala kapa imeile e sebelisitsoeng ha ho ne ho romeloa tletlebo.',
        },
        voicePage: {
            title: 'Kenya tletlebo ka lentsoe',
            description: 'Rekota tletlebo ea hau ka puo eo u phutholohileng ho e bua. Ofisiri ea helpdesk e tla mamela le ho u thusa ho e ngolisa.',
            instructions: 'Tobetsa Qala ho rekota, bua ka ho hlaka, ebe u tobetsa Emisa ho rekota. U ka mamela rekoto ea hau pele u e romela.',
            language: 'Puo eo u tla e bua',
            startRecording: 'Qala ho rekota',
            stopRecording: 'Emisa ho rekota',
            recordAgain: 'Rekota hape',
            chooseAudio: 'Kapa khetha rekoto ea molumo',
            selectedAudio: 'Rekoto e khethiloe',
            phone: 'Nomoro ea mohala (ha e tlamehe)',
            phoneHelp: 'Fana ka nomoro feela haeba u batla hore ofisiri e u letsetse.',
            submit: 'Romela rekoto ea ka',
            submitting: 'Re romela rekoto...',
            recording: 'Re ntse re rekota',
            microphoneError: 'Microphone ha ea qala. Lumella phihlello ea microphone kapa khetha rekoto ea molumo.',
            fileError: 'Khetha faele ea molumo e tšehetsoeng e sa feteng 20 MB.',
            languageEnglish: 'Senyesemane',
            languageSesotho: 'Sesotho',
            languageZulu: 'isiZulu',
            languageXhosa: 'isiXhosa',
            languageOther: 'Puo e \'ngoe',
            receivedTitle: 'Tletlebo ea hau ea lentsoe e amohetsoe',
            receivedDescription: 'Ofisiri ea helpdesk e tla mamela rekoto ea hau le ho lokisa phetolelo ea Senyesemane pele e ngolisa tletlebo.',
            reference: 'Nomoro ea hau ea referense',
            keepReference: 'Boloka nomoro ena hore u tle u e sebelise ha u ikopanya le helpdesk.',
            backHome: 'Khutlela leqepheng la qalo',
            privacy: 'Rekoto ea hau e bolokoa ka lekunutu, ’me e fumaneha feela ho basebetsi ba helpdesk ba lumelletsoeng.',
        },
    },
};

export const LanguageContext = createContext<{
    lang: Lang;
    t: Translations;
    toggle: () => void;
}>({
    lang: 'en',
    t: translations.en,
    toggle: () => {},
});
export const useI18n = () => useContext(LanguageContext);

// ---------- Global styles ----------
//
// The palette, keyframes and base rules that used to live in this inline
// <style> block now live in grms-site.css (imported at the top of this
// file), so both light/dark AND the roads/default color theme are real,
// cacheable CSS instead of a template string re-rendered on every toggle.
// Kept as a no-op component so existing <FontStyles /> call sites don't
// need to change.
export function FontStyles() {
    return null;
}

// ---------- Decorative backgrounds (grievance / road / resolution motif) ----------

/** Full hero backdrop: mountain ridges, a winding road, and small "resolved" waypoint markers. */
export function MountainRoadBackdrop() {
    return (
        <svg
            viewBox="0 0 600 420"
            className="grms-hero-backdrop absolute w-full"
            preserveAspectRatio="xMidYMax slice"
            aria-hidden="true"
            style={{ opacity: 0.55 }}
        >
            <path
                d="M0 300 L80 210 L150 270 L230 160 L300 260 L370 190 L460 280 L540 220 L600 290 L600 420 L0 420 Z"
                fill="var(--ridge-1)"
            />
            <path
                d="M0 340 L100 260 L190 320 L260 240 L340 320 L420 250 L500 330 L600 260 L600 420 L0 420 Z"
                fill="var(--ridge-2)"
            />
            <path
                d="M0 380 L120 320 L210 370 L300 310 L390 375 L480 320 L600 380 L600 420 L0 420 Z"
                fill="var(--ridge-3)"
            />
            <path
                d="M0 405 C 90 380, 140 420, 230 385 S 380 350, 460 390 S 560 400, 600 380"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="3"
                className="grms-road-line"
            />
            {/* resolution waypoints along the road */}
            {[
                { x: 140, y: 407 },
                { x: 340, y: 358 },
                { x: 520, y: 397 },
            ].map((p, i) => (
                <g key={i} transform={`translate(${p.x} ${p.y})`}>
                    <circle
                        r="9"
                        fill="var(--resolved-bg)"
                        stroke="var(--resolved)"
                        strokeWidth="1.5"
                    />
                    <path
                        d="M-3.5 0 L-1 2.5 L4 -3"
                        stroke="var(--resolved)"
                        strokeWidth="1.6"
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </g>
            ))}
            {/* a small "grievance" document marker */}
            <g transform="translate(70 60)" opacity="0.8">
                <rect
                    x="0"
                    y="0"
                    width="26"
                    height="32"
                    rx="2"
                    fill="var(--bg-raised)"
                    stroke="var(--border)"
                />
                <line
                    x1="5"
                    y1="8"
                    x2="21"
                    y2="8"
                    stroke="var(--text-secondary)"
                    strokeWidth="1.5"
                />
                <line
                    x1="5"
                    y1="14"
                    x2="21"
                    y2="14"
                    stroke="var(--text-secondary)"
                    strokeWidth="1.5"
                />
                <line
                    x1="5"
                    y1="20"
                    x2="15"
                    y2="20"
                    stroke="var(--text-secondary)"
                    strokeWidth="1.5"
                />
            </g>
        </svg>
    );
}

/** Restrained low-opacity road accent, reused as a secondary-page header background. */
export function RoadWatermark() {
    return (
        <svg
            viewBox="0 0 1000 200"
            className="absolute inset-0 h-full w-full"
            preserveAspectRatio="xMidYMax slice"
            aria-hidden="true"
            style={{ opacity: 0.3 }}
        >
            <path
                d="M0 190 L150 130 L260 175 L400 100 L520 170 L650 110 L780 180 L1000 120 L1000 200 L0 200 Z"
                fill="var(--ridge-1)"
            />
            <path
                d="M0 160 C 150 190, 300 130, 460 170 S 720 190, 1000 150"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="3"
                className="grms-road-line"
            />
        </svg>
    );
}

/** Divider used to connect sequential steps — the "road" the grievance travels. */
export function RoadDivider() {
    return (
        <svg
            viewBox="0 0 1000 40"
            className="hidden w-full md:block"
            style={{ height: 24 }}
            aria-hidden="true"
        >
            <line
                x1="20"
                y1="20"
                x2="980"
                y2="20"
                stroke="var(--border)"
                strokeWidth="2"
                strokeDasharray="1 10"
                strokeLinecap="round"
            />
            {[20, 265, 510, 755].map((x) => (
                <circle key={x} cx={x} cy="20" r="4" fill="var(--accent)" />
            ))}
        </svg>
    );
}

// ---------- Page shell (theme + language providers) ----------

export function PageShell({ children }: { children: React.ReactNode }) {
    const settings = useApplicationSettings();
    const page = usePage();
    // Lazy initializers so the very first render already reflects whatever
    // was picked in the app (or on a previous visit here) — no flash of
    // the wrong theme, and no more always-resetting to 'light'.
    const [theme, setTheme] = useState<Theme>(getInitialTheme);
    const colorTheme: ColorTheme =
        settings.theme === 'roads' ? 'roads' : 'default';
    const [lang, setLang] = useState<Lang>(() =>
        getInitialLanguage(page.props.locale),
    );

    const themeValue = {
        theme,
        toggle: () =>
            setTheme((v) => {
                const next: Theme = v === 'light' ? 'dark' : 'light';
                persist('appearance', next);

                return next;
            }),
    };
    const colorThemeValue = {
        colorTheme,

        toggle: () => {},
    };
    const langValue = {
        lang,
        t: translations[lang],
        toggle: () => {
            const next: Lang = lang === 'en' ? 'st' : 'en';
            setLang(next);
            persist('locale', next);
            router.get(
                route('locale.update', { locale: next }),
                {},
                { preserveScroll: true, preserveState: true },
            );
        },
    };

    return (
        <ThemeContext.Provider value={themeValue}>
            <ColorThemeContext.Provider value={colorThemeValue}>
                <LanguageContext.Provider value={langValue}>
                    <Shell>{children}</Shell>
                </LanguageContext.Provider>
            </ColorThemeContext.Provider>
        </ThemeContext.Provider>
    );
}

function Shell({ children }: { children: React.ReactNode }) {
    const { theme } = useTheme();
    const { colorTheme } = useColorTheme();

    return (
        <div
            className={`grms-root min-h-screen ${theme === 'dark' ? 'dark' : ''}`}
            data-theme={colorTheme === 'roads' ? 'roads' : undefined}
        >
            <FontStyles />
            {children}
        </div>
    );
}

// ---------- Nav ----------

// change from a private function to an exported one — everything else in the file stays identical
export function LanguageToggle() {
    const { lang, toggle } = useI18n();

    return (
        <button
            type="button"
            role="switch"
            aria-checked={lang === 'st'}
            onClick={toggle}
            className="flex h-9 min-w-16 items-center justify-center gap-1.5 rounded-full border px-2 text-xs font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
            style={{
                borderColor: 'var(--border)',
                color: 'var(--text-secondary)',
            }}
            aria-label={
                lang === 'en'
                    ? 'Switch language to Sesotho'
                    : 'Switch language to English'
            }
        >
            <span style={{ opacity: lang === 'en' ? 1 : 0.4 }}>🇬🇧 EN</span>
            <span style={{ color: 'var(--border)' }}>/</span>
            <span style={{ opacity: lang === 'st' ? 1 : 0.4 }}>🇱🇸 ST</span>
        </button>
    );
}

function ThemeToggle() {
    const { theme, toggle } = useTheme();

    return (
        <button
            onClick={toggle}
            className="flex h-8 w-8 items-center justify-center rounded-full border"
            style={{
                borderColor: 'var(--border)',
                color: 'var(--text-secondary)',
            }}
            aria-label="Toggle dark mode"
        >
            {theme === 'light' ? (
                <Moon className="h-4 w-4" />
            ) : (
                <Sun className="h-4 w-4" />
            )}
        </button>
    );
}

export function NavBar() {
    const [open, setOpen] = useState(false);
    const [activeHref, setActiveHref] = useState('');
    const { t } = useI18n();
    const settings = useApplicationSettings();
    const links = [
        { label: t.nav.product, href: `${HOME_URL}#features` },
        { label: t.nav.howItWorks, href: `${HOME_URL}#how-it-works` },
        { label: t.nav.whoItsFor, href: `${HOME_URL}#audiences` },
        { label: t.nav.security, href: `${HOME_URL}#security` },
        { label: t.nav.faqs, href: FAQ_URL },
        { label: t.nav.contact, href: CONTACT_URL },
    ];

    useEffect(() => {
        const syncHash = () => {
            setActiveHref(
                window.location.hash
                    ? `${HOME_URL}${window.location.hash}`
                    : '',
            );
        };

        syncHash();
        window.addEventListener('hashchange', syncHash);

        const sections = ['features', 'how-it-works', 'audiences', 'security']
            .map((id) => document.getElementById(id))
            .filter((section): section is HTMLElement => section !== null);

        const observer = new IntersectionObserver(
            (entries) => {
                const visibleSection = entries
                    .filter((entry) => entry.isIntersecting)
                    .sort(
                        (first, second) =>
                            first.boundingClientRect.top -
                            second.boundingClientRect.top,
                    )[0];

                if (visibleSection) {
                    setActiveHref(
                        `${HOME_URL}#${visibleSection.target.id}`,
                    );
                }
            },
            { rootMargin: '-20% 0px -65% 0px', threshold: 0 },
        );

        sections.forEach((section) => observer.observe(section));

        return () => {
            window.removeEventListener('hashchange', syncHash);
            observer.disconnect();
        };
    }, []);

    const configuredProjectName = settings.project_name?.trim();
    const projectTitle =
        !configuredProjectName || configuredProjectName.toLowerCase() === 'grms'
            ? SYSTEM_FULL_NAME_EN
            : configuredProjectName;
    const projectTitleLines = splitProjectTitle(projectTitle);
    const navLinkClass =
        'min-w-0 max-w-28 rounded-full border px-3 py-1.5 text-center text-sm leading-tight font-medium break-words whitespace-normal transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';

    const navLinkStyle = (href: string): React.CSSProperties => ({
        borderColor: activeHref === href ? 'var(--accent)' : 'transparent',
        background:
            activeHref === href ? 'var(--accent)' : 'transparent',
        color: activeHref === href ? '#fff' : 'var(--text-secondary)',
    });

    return (
        <header
            className="sticky top-0 z-30 border-b"
            style={{
                borderColor: 'var(--border)',
                background: 'var(--bg-page-translucent)',
                backdropFilter: 'blur(6px)',
            }}
        >
            <div
                className="px-4 py-2 text-center text-xs"
                style={{
                    background: 'var(--bg-inverse)',
                    color: 'var(--text-on-inverse-secondary)',
                }}
            >
                {t.funding}
            </div>
            <div className="mx-auto grid max-w-7xl grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 px-4 py-3.5 sm:gap-3 sm:px-6">
                {/* Left: logo + project name */}
                <Link
                    href={HOME_URL}
                    className="flex min-w-0 shrink items-center gap-2.5"
                >
                    <img
                        src={settings.logo_url ?? '/logo.png'}
                        alt={projectTitle}
                        className="size-10 shrink-0 rounded-sm object-contain"
                    />
                    <div className="hidden min-w-0 leading-tight sm:block">
                        <div className="font-display text-[15px] font-semibold tracking-tight">
                            <span className="block whitespace-nowrap">
                                {projectTitleLines.firstLine}
                            </span>
                            {projectTitleLines.secondLine && (
                                <span className="block whitespace-nowrap text-[13px]">
                                    {projectTitleLines.secondLine}
                                </span>
                            )}
                        </div>
                        <div
                            className="mt-0.5 text-[10px] whitespace-nowrap"
                            style={{ color: 'var(--text-secondary)' }}
                        >
                            {settings.tagline ?? AUTHORITY}
                        </div>
                    </div>
                </Link>

                {/* Center: menu */}
                <nav className="hidden min-w-0 flex-wrap items-center justify-center gap-x-2 gap-y-1 2xl:flex">
                    {links.map((l) => (
                        <Link
                            key={l.label}
                            href={l.href}
                            className={`${navLinkClass} text-center`}
                            style={navLinkStyle(l.href)}
                            aria-current={
                                activeHref === l.href ? 'location' : undefined
                            }
                            onClick={() => setActiveHref(l.href)}
                        >
                            {l.label}
                        </Link>
                    ))}
                </nav>

                {/* Right: sign in, theme, language */}
                <div className="hidden shrink-0 items-center gap-3 justify-self-end 2xl:flex">
                    <Button
                        asChild
                        variant="ghost"
                        className="h-9 text-sm whitespace-nowrap"
                        style={{ color: 'var(--text-primary)' }}
                    >
                        <Link href={LOGIN_URL}>{t.nav.signIn}</Link>
                    </Button>

                    <Separator
                        orientation="vertical"
                        className="h-5"
                        style={{ background: 'var(--border)' }}
                    />
                    <ThemeToggle />
                    <LanguageToggle />
                </div>

                <div className="flex min-w-0 items-center gap-1 justify-self-end sm:gap-2 2xl:hidden">
                    <ThemeToggle />
                    <LanguageToggle />
                    <button
                        type="button"
                        onClick={() => setOpen(!open)}
                        aria-label={open ? 'Close menu' : 'Open menu'}
                        aria-expanded={open}
                        className="flex h-10 w-10 items-center justify-center rounded-md transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
                        style={{ color: 'var(--text-primary)' }}
                    >
                        {open ? (
                            <X className="h-5 w-5" />
                        ) : (
                            <Menu className="h-5 w-5" />
                        )}
                    </button>
                </div>
            </div>

            {open && (
                <div
                    className="flex flex-col gap-2 border-t px-4 py-4 sm:gap-3 sm:px-6 2xl:hidden"
                    style={{
                        borderColor: 'var(--border)',
                        background: 'var(--bg-page)',
                    }}
                >
                    {links.map((l) => (
                        <Link
                            key={l.label}
                            href={l.href}
                            className={`${navLinkClass} w-full text-left`}
                            style={navLinkStyle(l.href)}
                            aria-current={
                                activeHref === l.href ? 'location' : undefined
                            }
                            onClick={() => {
                                setActiveHref(l.href);
                                setOpen(false);
                            }}
                        >
                            {l.label}
                        </Link>
                    ))}
                    <Button
                        asChild
                        variant="outline"
                        className="w-full"
                        style={{ borderColor: 'var(--border)' }}
                    >
                        <Link href={LOGIN_URL}>{t.nav.signIn}</Link>
                    </Button>
                </div>
            )}
        </header>
    );
}

// ---------- Footer (column layout) ----------

export function Footer() {
    const { t } = useI18n();
    const settings = useApplicationSettings();
    const socialLinks = Object.entries(settings.social_links ?? {})
        .filter((entry): entry is [string, string] => Boolean(entry[1]))
        .map(([platform, url]) => ({
            platform: platform[0]?.toUpperCase() + platform.slice(1),
            url,
        }));
    const logoUrl = settings.logo_url ?? settings.logo_path ?? '/logo.png';
    const configuredProjectName = settings.project_name?.trim();
    const projectName =
        !configuredProjectName || configuredProjectName.toLowerCase() === 'grms'
            ? SYSTEM_FULL_NAME_EN
            : configuredProjectName;
    const projectTitleLines = splitProjectTitle(projectName);

    return (
        <footer className="border-t" style={{ borderColor: 'var(--border)' }}>
            <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-6 py-12 md:grid-cols-4">
                <div className="col-span-2 md:col-span-1">
                    <div className="mb-3 flex items-center gap-2.5">
                        <img
                            src={logoUrl}
                            alt={projectName}
                            className="size-10 shrink-0 object-contain"
                            style={{
                                filter: 'drop-shadow(0 0 2px var(--accent))',
                            }}
                        />
                        <span className="font-display text-sm leading-tight font-semibold">
                            <span className="block whitespace-nowrap">
                                {projectTitleLines.firstLine}
                            </span>
                            {projectTitleLines.secondLine && (
                                <span className="block whitespace-nowrap text-xs">
                                    {projectTitleLines.secondLine}
                                </span>
                            )}
                        </span>
                    </div>
                    <p
                        className="mb-3 text-xs"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        {settings.tagline ?? t.footer.tagline}
                    </p>
                    <p
                        className="text-xs leading-relaxed"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        {t.footer.fundingLong}
                    </p>
                </div>

                <div className="space-y-2">
                    <p
                        className="mb-3 text-xs font-semibold tracking-wide uppercase"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        {t.footer.colProduct}
                    </p>
                    <Link
                        href={`${HOME_URL}#features`}
                        className="block text-sm"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        {t.nav.product}
                    </Link>
                    <Link
                        href={`${HOME_URL}#how-it-works`}
                        className="block text-sm"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        {t.nav.howItWorks}
                    </Link>
                    <Link
                        href={`${HOME_URL}#audiences`}
                        className="block text-sm"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        {t.nav.whoItsFor}
                    </Link>
                    <Link
                        href={`${HOME_URL}#security`}
                        className="block text-sm"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        {t.nav.security}
                    </Link>
                </div>

                <div className="space-y-2">
                    <p
                        className="mb-3 text-xs font-semibold tracking-wide uppercase"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        {t.footer.colProject}
                    </p>
                    <Link
                        href={HOME_URL}
                        className="block text-sm"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        {t.footer.about}
                    </Link>
                    <Link
                        href={FAQ_URL}
                        className="block text-sm"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        {t.nav.faqs}
                    </Link>
                    <Link
                        href={CONTACT_URL}
                        className="block text-sm"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        {t.nav.contact}
                    </Link>
                    {settings.privacy_policy_url && (
                        <a
                            href={settings.privacy_policy_url}
                            className="block text-sm"
                            style={{ color: 'var(--text-secondary)' }}
                        >
                            Privacy policy
                        </a>
                    )}
                    {settings.terms_url && (
                        <a
                            href={settings.terms_url}
                            className="block text-sm"
                            style={{ color: 'var(--text-secondary)' }}
                        >
                            Terms of use
                        </a>
                    )}
                </div>

                <div className="space-y-2">
                    <p
                        className="mb-3 text-xs font-semibold tracking-wide uppercase"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        {t.footer.colContact}
                    </p>
                    {(settings.address_line
                        ? [settings.address_line]
                        : t.contactPage.addressLines
                    ).map((line) => (
                        <p
                            key={line}
                            className="text-sm"
                            style={{ color: 'var(--text-secondary)' }}
                        >
                            {line}
                        </p>
                    ))}
                    {settings.email && (
                        <a
                            href={`mailto:${settings.email}`}
                            className="block text-sm"
                            style={{ color: 'var(--text-secondary)' }}
                        >
                            {settings.email}
                        </a>
                    )}
                    {settings.phone && (
                        <a
                            href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`}
                            className="block text-sm"
                            style={{ color: 'var(--text-secondary)' }}
                        >
                            {settings.phone}
                        </a>
                    )}
                    {settings.whatsapp && (
                        <a
                            href={`https://wa.me/${settings.whatsapp.replace(/[^\d]/g, '')}`}
                            className="block text-sm"
                            style={{ color: 'var(--text-secondary)' }}
                        >
                            WhatsApp
                        </a>
                    )}
                    {socialLinks.map((link) => (
                        <a
                            key={link.platform}
                            href={link.url}
                            className="block text-sm"
                            style={{ color: 'var(--text-secondary)' }}
                        >
                            {link.platform}
                        </a>
                    ))}
                </div>
            </div>
            <div
                className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 border-t px-6 py-4 text-xs"
                style={{
                    borderColor: 'var(--border)',
                    color: 'var(--text-secondary)',
                }}
            >
                <div>
                    {settings.footer_text ??
                        `© ${new Date().getFullYear()} ${AUTHORITY}`}
                </div>
                {settings.site_total !== null &&
                    settings.site_total !== undefined && (
                        <div
                            className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium"
                            style={{
                                borderColor: 'var(--border)',
                                background: 'var(--bg-raised)',
                                color: 'var(--text-primary)',
                            }}
                        >
                            <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                            <span>{t.footer.totalSiteVisits}:</span>
                            <span className="font-mono font-bold">
                                {Number(settings.site_total).toLocaleString()}
                            </span>
                        </div>
                    )}
            </div>
        </footer>
    );
}
