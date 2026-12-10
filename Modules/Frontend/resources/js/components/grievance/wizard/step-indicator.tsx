import { CheckCircle2 } from 'lucide-react';
import React from 'react';
import { useGrievanceText } from '@modules/Frontend/hooks/use-grievance-text';

export function StepIndicator({ step }: { step: number }) {
    const gp = useGrievanceText();
    const labels: string[] = gp.steps;

    return (
        <div className="mb-8 flex items-center">
            {labels.map((label, i) => {
                const n = i + 1;
                const active = n <= step;
                const isLast = i === labels.length - 1;

                return (
                    <React.Fragment key={label}>
                        <div className="flex flex-col items-center gap-1.5 3xl:gap-2.5">
                            <div
                                className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition-colors duration-300 3xl:h-10 3xl:w-10"
                                style={{
                                    background: active
                                        ? 'var(--accent)'
                                        : 'transparent',
                                    border: `1.5px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
                                    color: active
                                        ? '#FFFFFF'
                                        : 'var(--text-secondary)',
                                }}
                            >
                                {n < step ? (
                                    <CheckCircle2 className="h-3.5 w-3.5 3xl:h-5 3xl:w-5" />
                                ) : (
                                    n
                                )}
                            </div>
                            <span
                                className="hidden text-[11px] font-semibold sm:block 3xl:text-sm"
                                style={{
                                    color: active
                                        ? 'var(--text-primary)'
                                        : 'var(--text-secondary)',
                                }}
                            >
                                {label}
                            </span>
                        </div>
                        {!isLast && (
                            <div
                                className="mx-2 h-px flex-1 transition-colors duration-300 3xl:mx-4"
                                style={{
                                    background:
                                        n < step
                                            ? 'var(--accent)'
                                            : 'var(--border)',
                                }}
                            />
                        )}
                    </React.Fragment>
                );
            })}
        </div>
    );
}
