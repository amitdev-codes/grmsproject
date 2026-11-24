import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, Construction, MapPinOff } from 'lucide-react';
import {
    CONTACT_URL,
    FILE_GRIEVANCE_URL,
    Footer,
    HOME_URL,
    NavBar,
    PageShell,
    RoadWatermark,
} from './site-shared';

type Props = {
    status: number;
};

export default function ErrorPage({ status }: Props) {
    const unavailable = status === 503;
    const Icon = unavailable ? Construction : MapPinOff;
    const heading = unavailable
        ? 'We’ll be back on the road soon.'
        : 'This road doesn’t lead anywhere.';
    const description = unavailable
        ? 'The grievance service is temporarily unavailable while we carry out maintenance. Please try again in a little while.'
        : 'The page you’re looking for may have moved, or the address may be incorrect. Let’s get you back on track.';

    return (
        <PageShell>
            <Head
                title={unavailable ? 'Service unavailable' : 'Page not found'}
            />
            <div className="flex min-h-screen flex-col">
                <NavBar />
                <main
                    id="main-content"
                    className="relative flex flex-1 items-center justify-center overflow-hidden px-5 py-16 sm:px-8"
                >
                    <RoadWatermark />
                    <section className="relative z-10 w-full max-w-3xl text-center">
                        <div
                            className="mx-auto mb-7 flex size-16 items-center justify-center rounded-full border"
                            style={{
                                borderColor: 'var(--border)',
                                background: 'var(--bg-raised)',
                                color: 'var(--accent)',
                            }}
                        >
                            <Icon className="size-7" aria-hidden="true" />
                        </div>
                        <p
                            className="mb-3 font-mono text-sm font-medium tracking-[0.2em]"
                            style={{ color: 'var(--accent-dark)' }}
                        >
                            {unavailable ? 'SERVICE STATUS' : 'OFF THE MAP'}
                            <span
                                className="mx-2"
                                style={{ color: 'var(--border)' }}
                            >
                                /
                            </span>
                            {status}
                        </p>
                        <h1 className="font-display text-4xl leading-tight font-semibold tracking-tight sm:text-5xl">
                            {heading}
                        </h1>
                        <p
                            className="mx-auto mt-5 max-w-xl text-base leading-7 sm:text-lg"
                            style={{ color: 'var(--text-secondary)' }}
                        >
                            {description}
                        </p>

                        <div className="mx-auto mt-9 flex max-w-md flex-col justify-center gap-3 sm:flex-row">
                            <Link
                                href={HOME_URL}
                                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                style={{
                                    background: 'var(--accent)',
                                    color: '#fff',
                                }}
                            >
                                <ArrowLeft
                                    className="size-4"
                                    aria-hidden="true"
                                />
                                Back to home
                            </Link>
                            <Link
                                href={
                                    unavailable
                                        ? CONTACT_URL
                                        : FILE_GRIEVANCE_URL
                                }
                                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-5 text-sm font-semibold transition-colors hover:bg-[var(--bg-raised)] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                style={{
                                    borderColor: 'var(--border)',
                                    color: 'var(--text-primary)',
                                }}
                            >
                                {unavailable
                                    ? 'Contact us'
                                    : 'File a grievance'}
                                <ArrowRight
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            </Link>
                        </div>

                        <p
                            className="mt-12 inline-flex items-center gap-2 text-xs"
                            style={{ color: 'var(--text-secondary)' }}
                        >
                            <MapPinOff
                                className="size-3.5"
                                aria-hidden="true"
                            />
                            Roads Directorate · Government of Lesotho
                        </p>
                    </section>
                </main>
                <Footer />
            </div>
        </PageShell>
    );
}
