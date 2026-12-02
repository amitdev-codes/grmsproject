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
    MountainRoadBackdrop,
    RoadWatermark,
    SYSTEM_FULL_NAME_EN,
    useApplicationSettings,
} from '@modules/Frontend/pages/site-shared';

const INVERSE_BG = 'var(--bg-inverse, #10203D)';
const INVERSE_TEXT = 'var(--text-on-inverse, #FFFFFF)';
const INVERSE_TEXT_SECONDARY =
    'var(--text-on-inverse-secondary, rgba(255,255,255,0.72))';
const ACCENT = 'var(--accent, #D4A017)';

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
                    background: `linear-gradient(135deg, ${INVERSE_BG}, color-mix(in srgb, var(--accent, #25A9E0) 22%, ${INVERSE_BG}) 55%, ${INVERSE_BG})`,
                }}
            >
                <div className="absolute inset-0" style={{ opacity: 0.28 }}>
                    <MountainRoadBackdrop />
                </div>
                <div
                    className="absolute inset-0"
                    style={{
                        background: `linear-gradient(135deg, color-mix(in srgb, var(--accent, #25A9E0) 16%, ${INVERSE_BG}), ${INVERSE_BG} 62%, color-mix(in srgb, var(--accent-dark, #176D91) 22%, ${INVERSE_BG}))`,
                    }}
                />
                <div className="absolute inset-0" style={{ opacity: 0.12 }}>
                    <RoadWatermark />
                </div>
                <div
                    className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full"
                    style={{
                        background: ACCENT,
                        opacity: 0.12,
                        filter: 'blur(80px)',
                    }}
                />

                <div className="relative z-10 flex h-full flex-col justify-between p-12">
                    <Link
                        href={home()}
                        className="flex items-center gap-3 font-medium"
                        style={{ color: INVERSE_TEXT }}
                    >
                        <img
                            src={settings.logo_url ?? '/images/rd-logo.png'}
                            alt={settings.short_name ?? 'GRMS'}
                            className={`rd-brand-logo rd-brand-logo--compact rd-brand-logo-on-dark-surface ${settings.logo_url ? '' : 'rd-brand-logo--dark-variant'} rounded-sm object-contain`}
                        />
                        <span
                            className="font-display text-lg"
                            style={{ color: INVERSE_TEXT }}
                        >
                            {projectName}
                        </span>
                    </Link>

                    <div>
                        <Badge
                            variant="outline"
                            className="mb-4 border-none font-mono text-xs font-semibold"
                            style={{ color: '#10203D', background: ACCENT }}
                        >
                            {settings.project_name ?? BRAND_EYEBROW}
                        </Badge>
                        <h2
                            className="mb-6 max-w-sm font-display text-3xl leading-tight font-semibold"
                            style={{ color: INVERSE_TEXT }}
                        >
                            {settings.tagline ?? BRAND_HEADLINE}
                        </h2>
                        <ul className="max-w-sm space-y-3">
                            {BRAND_POINTS.map((point) => (
                                <li
                                    key={point}
                                    className="flex items-start gap-2.5 text-sm"
                                    style={{ color: INVERSE_TEXT_SECONDARY }}
                                >
                                    <ShieldCheck
                                        className="mt-0.5 h-4 w-4 shrink-0"
                                        style={{ color: ACCENT }}
                                    />
                                    <span>{point}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <p
                        className="text-xs"
                        style={{ color: INVERSE_TEXT_SECONDARY }}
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
