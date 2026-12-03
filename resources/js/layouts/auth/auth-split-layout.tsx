import { Link } from '@inertiajs/react';
import { ShieldCheck } from 'lucide-react';
import { useEffect } from 'react';
import type { PropsWithChildren } from 'react';
import { Badge } from '@/components/ui/badge';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';

import { home } from '@/routes';
import {
    SYSTEM_FULL_NAME_EN,
    useApplicationSettings,
} from '@modules/Frontend/pages/site-shared';

const BRAND_TEXT = '#16324A';
const BRAND_MUTED = '#496779';
const BRAND_ACCENT = '#24799B';

const BRAND_EYEBROW = 'Grievance Redress Management System';
const BRAND_HEADLINE =
    'One place to raise, track, and resolve public service concerns.';
const BRAND_FOOTER = 'A service of the Government of Lesotho.';
const BRAND_POINTS = [
    'File a grievance in minutes, with or without giving your name',
    'Track progress any time with a single reference number',
    'Every case is routed straight to the right district office',
];

export default function AuthSplitLayout({
    children,
    title = '',
    description = '',
}: PropsWithChildren<{ title?: string; description?: string }>) {
    const settings = useApplicationSettings();
    const configuredProjectName = settings.project_name?.trim();
    const projectName =
        !configuredProjectName || configuredProjectName.toLowerCase() === 'grms'
            ? SYSTEM_FULL_NAME_EN
            : configuredProjectName;

    useEffect(() => {
        if (settings.theme && settings.theme !== 'default') {
            document.documentElement.setAttribute('data-theme', settings.theme);
        } else {
            document.documentElement.removeAttribute('data-theme');
        }
    }, [settings.theme]);

    return (
        <div
            className="grid min-h-svh md:grid-cols-2"
            style={{ background: 'var(--bg-page, #F7F5F0)' }}
        >
            <div
                className="relative hidden overflow-hidden md:block"
                style={{
                    background: 'linear-gradient(145deg, #F6FAFC 0%, #E3F0F5 55%, #D4E8F0 100%)',
                }}
            >
                <div
                    className="absolute inset-0"
                    style={{
                        backgroundImage:
                            'radial-gradient(circle at 16% 18%, rgba(255,255,255,.9), transparent 38%), linear-gradient(145deg, transparent 40%, rgba(36,121,155,.05))',
                    }}
                />
                <svg
                    aria-hidden="true"
                    viewBox="0 0 800 900"
                    preserveAspectRatio="xMidYMid slice"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                    style={{ color: BRAND_ACCENT, opacity: 0.13 }}
                >
                    <g fill="none" stroke="currentColor" strokeWidth="3">
                        <path d="M0 590H800M70 590Q400 120 730 590M155 470V720M645 470V720" />
                        <path d="M70 590H730L645 710H155Z" />
                        <path d="M70 590L155 710 240 590 325 710 410 590 495 710 580 590 645 710 730 590" />
                        <path d="M155 470V590M220 390V590M285 320V590M350 275V590M415 275V590M480 320V590M545 390V590M645 470V590" />
                        <path d="M95 555L155 590M160 490L220 590M230 410L285 590M300 345L350 590M500 345L480 590M570 410L545 590M640 490L645 590M705 555L645 590" />
                    </g>
                </svg>

                <div className="relative z-10 flex h-full flex-col justify-between p-12">
                    <Link
                        href={home()}
                        className="flex items-center gap-3 font-medium"
                        style={{ color: BRAND_TEXT }}
                    >
                        <img
                            src={settings.logo_url ?? '/logo.png'}
                            alt={settings.short_name ?? 'GRMS'}
                            className="h-19 w-26.5 shrink-0 rounded-lg bg-white p-1.5 object-contain"
                        />
                        <span
                            className="font-display text-xl font-semibold"
                            style={{ color: BRAND_TEXT }}
                        >
                            {projectName}
                        </span>
                    </Link>

                    <div>
                        <Badge
                            variant="outline"
                            className="mb-4 border-none font-mono text-xs font-semibold"
                            style={{ color: '#FFFFFF', background: BRAND_ACCENT }}
                        >
                            {settings.project_name ?? BRAND_EYEBROW}
                        </Badge>
                        <h2
                            className="mb-6 max-w-sm font-display text-3xl leading-tight font-semibold"
                            style={{ color: BRAND_TEXT }}
                        >
                            {settings.tagline ?? BRAND_HEADLINE}
                        </h2>
                        <ul className="max-w-sm space-y-3">
                            {BRAND_POINTS.map((point) => (
                                <li
                                    key={point}
                                    className="flex items-start gap-2.5 text-sm"
                                    style={{ color: BRAND_MUTED }}
                                >
                                    <ShieldCheck
                                        className="mt-0.5 h-4 w-4 shrink-0"
                                        style={{ color: BRAND_ACCENT }}
                                    />
                                    <span>{point}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <p
                        className="text-xs"
                        style={{ color: BRAND_MUTED }}
                    >
                        {settings.footer_text ?? BRAND_FOOTER}
                    </p>
                </div>
            </div>

            {/* Form panel */}
            <main
                id="main-content"
                tabIndex={-1}
                className="relative flex flex-col justify-center px-6 py-10 sm:px-10 md:px-16"
                style={{
                    background:
                        'radial-gradient(720px 360px at 100% 0%, color-mix(in srgb, var(--accent, #2563eb) 12%, transparent), transparent 60%), radial-gradient(640px 340px at 0% 100%, color-mix(in srgb, var(--resolved, #16a34a) 10%, transparent), transparent 60%)',
                }}
            >
                <div className="mx-auto w-full max-w-md">
                    <Card
                        className="relative overflow-hidden rounded-2xl border shadow-lg"
                        style={{ borderColor: 'var(--border, #E4E1D8)' }}
                    >
                        <span
                            aria-hidden="true"
                            className="absolute inset-x-0 top-0 h-1"
                            style={{
                                background:
                                    'linear-gradient(90deg, var(--accent, #2563eb), var(--accent-dark, #7c3aed), var(--resolved, #16a34a))',
                            }}
                        />
                        {(title || description) && (
                            <CardHeader className="px-8 pt-8 pb-0 text-center">
                                {title && (
                                    <CardTitle className="font-display text-xl">
                                        {title}
                                    </CardTitle>
                                )}
                                {description && (
                                    <CardDescription>
                                        {description}
                                    </CardDescription>
                                )}
                            </CardHeader>
                        )}
                        <CardContent className="px-8 py-8">
                            {children}
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    );
}
