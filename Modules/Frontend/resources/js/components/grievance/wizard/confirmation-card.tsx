import { ArrowRight, CheckCircle2, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useGrievanceText } from '@modules/Frontend/hooks/use-grievance-text';
import { formatDate } from '@modules/Frontend/lib/grievance/format';
import type { SubmissionConfirmation } from '@modules/Frontend/types/grievance-form';

export function ConfirmationCard({
    confirmation,
    onTrack,
    onFileAnother,
}: {
    confirmation: SubmissionConfirmation;
    onTrack: () => void;
    onFileAnother: () => void;
}) {
    const gp = useGrievanceText();

    return (
        <Card
            className="border"
            style={{
                borderColor: 'var(--resolved)',
                background: 'var(--resolved-bg)',
            }}
        >
            <CardContent className="p-8 text-center">
                <CheckCircle2
                    className="mx-auto mb-4 h-10 w-10"
                    style={{ color: 'var(--resolved)' }}
                />
                <h2 className="mb-2 font-display text-2xl font-semibold">
                    {gp.received}
                </h2>
                <p
                    className="mb-6 text-sm"
                    style={{ color: 'var(--text-secondary)' }}
                >
                    Keep this tracking number to check your grievance status. A
                    formal reference number will be issued after registration.
                </p>

                <div
                    className="mx-auto mb-6 flex max-w-xs items-center justify-between rounded-md border px-4 py-3"
                    style={{
                        borderColor: 'var(--border)',
                        background: 'var(--bg-page)',
                    }}
                >
                    <span className="font-mono text-lg font-semibold">
                        {confirmation.trackingNumber}
                    </span>
                    <button
                        type="button"
                        aria-label="Copy tracking number"
                        onClick={() =>
                            navigator.clipboard?.writeText(
                                confirmation.trackingNumber,
                            )
                        }
                        className="rounded p-1.5 transition-colors hover:bg-black/5"
                    >
                        <Copy
                            className="h-4 w-4"
                            style={{ color: 'var(--text-secondary)' }}
                        />
                    </button>
                </div>

                {confirmation.referenceNumber && (
                    <p className="mb-4 text-sm font-medium">
                        Formal reference: {confirmation.referenceNumber}
                    </p>
                )}

                <p
                    className="mb-6 text-xs"
                    style={{ color: 'var(--text-secondary)' }}
                >
                    {gp.targetResponseBy.replace(
                        '{date}',
                        formatDate(confirmation.slaDue),
                    )}
                </p>

                <div className="flex flex-wrap justify-center gap-3">
                    <Button
                        onClick={onTrack}
                        style={{
                            background: 'var(--accent)',
                            color: '#FFFFFF',
                        }}
                    >
                        {gp.trackThisGrievance}{' '}
                        <ArrowRight className="ml-1 h-4 w-4" />
                    </Button>
                    <Button
                        variant="outline"
                        style={{
                            borderColor: 'var(--text-primary)',
                            color: 'var(--text-primary)',
                        }}
                        onClick={onFileAnother}
                    >
                        {gp.fileAnother}
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
