import { ChevronRight, Route } from 'lucide-react';
import { CONNECTOR_POSITIONS, STEP_POSITIONS } from '../../constants/landing-page/how-it-works';
import { HOW_ICONS } from '../../lookup/landing-page/icons';
import { useI18n } from '../../pages/site-shared';

export function HowItWorksSection() {
    const { t } = useI18n();

    return (
        <section
            id="how-it-works"
            className="grms-how grms-bridge-pattern py-12 3xl:py-20"
        >
            <div className="relative z-10 mx-auto max-w-7xl px-4">
                <h2 className="mb-6 text-center font-display text-2xl font-semibold md:text-3xl 3xl:mb-10 3xl:text-4xl">
                    {t.how.heading}
                </h2>
                <div className="mx-auto mt-8 hidden h-110 w-full max-w-180 md:block 3xl:mt-12 3xl:h-[34rem] 3xl:max-w-[58rem]">
                    <div className="relative h-full w-full">
                        <svg
                            className="absolute inset-0 h-full w-full"
                            viewBox="0 0 100 100"
                            aria-hidden="true"
                        >
                            <circle
                                cx="50"
                                cy="50"
                                r="34"
                                fill="none"
                                stroke="var(--border)"
                                strokeWidth="0.8"
                                strokeDasharray="2 1.5"
                            />
                        </svg>
                        <div
                            className="absolute top-1/2 left-1/2 flex h-36 w-36 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-2 text-center shadow-sm 3xl:h-48 3xl:w-48"
                            style={{
                                borderColor: 'var(--accent)',
                                background: 'var(--bg-page)',
                            }}
                        >
                            <Route
                                className="mb-2 h-6 w-6 3xl:h-8 3xl:w-8"
                                style={{ color: 'var(--accent)' }}
                            />
                            <span className="px-3 text-sm font-semibold">
                                {t.how.journey}
                            </span>
                        </div>
                        {CONNECTOR_POSITIONS.map((connector, index) => (
                            <span
                                key={`connector-${index}`}
                                aria-hidden="true"
                                className="absolute z-10 flex h-6 w-6 items-center justify-center rounded-full border shadow-sm"
                                style={{
                                    left: connector.left,
                                    top: connector.top,
                                    borderColor: 'var(--border)',
                                    background: 'var(--bg-page)',
                                    color: 'var(--accent)',
                                    transform: `translate(-50%, -50%) rotate(${connector.rotate}deg)`,
                                }}
                            >
                                <ChevronRight className="h-3.5 w-3.5 3xl:h-5 3xl:w-5" />
                            </span>
                        ))}
                        {t.how.steps.map((step, index) => {
                            const Icon = HOW_ICONS[index % HOW_ICONS.length];
                            const position =
                                STEP_POSITIONS[index % STEP_POSITIONS.length];

                            return (
                                <article
                                    key={step.title}
                                    className="absolute z-10 w-47.5 -translate-x-1/2 -translate-y-1/2 rounded-md border p-3 shadow-sm 3xl:w-64 3xl:p-5"
                                    style={{
                                        ...position,
                                        borderColor: 'var(--border)',
                                        background: 'var(--bg-page)',
                                    }}
                                >
                                    <div className="mb-2 flex items-center gap-2">
                                        <span
                                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full 3xl:h-11 3xl:w-11"
                                            style={{
                                                background: 'var(--accent)',
                                                color: '#fff',
                                            }}
                                        >
                                            <Icon className="h-4 w-4 3xl:h-5 3xl:w-5" />
                                        </span>
                                        <span
                                            className="font-mono text-xs"
                                            style={{ color: 'var(--accent)' }}
                                        >
                                            {String(index + 1).padStart(2, '0')}
                                        </span>
                                    </div>
                                    <h3 className="mb-1 text-sm font-semibold">
                                        {step.title}
                                    </h3>
                                    <p
                                        className="text-xs leading-relaxed"
                                        style={{
                                            color: 'var(--text-secondary)',
                                        }}
                                    >
                                        {step.desc}
                                    </p>
                                </article>
                            );
                        })}
                    </div>
                </div>
                <div className="mt-8 space-y-4 md:hidden">
                    {t.how.steps.map((step, index) => {
                        const Icon = HOW_ICONS[index % HOW_ICONS.length];

                        return (
                            <article
                                key={step.title}
                                className="flex gap-3 rounded-md border p-4"
                                style={{
                                    borderColor: 'var(--border)',
                                    background: 'var(--bg-page)',
                                }}
                            >
                                <span
                                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                                    style={{
                                        background: 'var(--accent)',
                                        color: '#fff',
                                    }}
                                >
                                    <Icon className="h-4 w-4" />
                                </span>
                                <div>
                                    <span
                                        className="font-mono text-xs"
                                        style={{ color: 'var(--accent)' }}
                                    >
                                        {String(index + 1).padStart(2, '0')}
                                    </span>
                                    <h3 className="font-semibold">
                                        {step.title}
                                    </h3>
                                    <p
                                        className="text-sm leading-relaxed"
                                        style={{
                                            color: 'var(--text-secondary)',
                                        }}
                                    >
                                        {step.desc}
                                    </p>
                                </div>
                            </article>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
