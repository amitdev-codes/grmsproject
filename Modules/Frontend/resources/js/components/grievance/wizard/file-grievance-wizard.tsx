import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { usePage } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useGrievanceForm } from '@modules/Frontend/hooks/use-grievance-form';
import { useGrievanceText } from '@modules/Frontend/hooks/use-grievance-text';
import { usePendingFiles } from '@modules/Frontend/hooks/use-pending-files';
import { useSubmitGrievance } from '@modules/Frontend/hooks/use-submit-grievance';
import { getTrackingContact } from '@modules/Frontend/lib/grievance/contact';
import { canProceed } from '@modules/Frontend/lib/grievance/step-validation';
import { ConfirmationCard } from './confirmation-card';
import { SimilarGrievanceDialog } from './similar-grievance-dialog';
import { StepIndicator } from './step-indicator';
import { AttachmentsStep } from './steps/attachments-step';
import { ContactStep } from './steps/contact-step';
import { DetailsStep } from './steps/details-step';
import { LocationStep } from './steps/location-step';
import { PriorActionsStep } from './steps/prior-actions-step';
import { ReviewStep } from './steps/review-step';

function readCategoryFromUrl(url: string | undefined): number | null {
    if (!url || typeof window === 'undefined') {
        return null;
    }

    const raw = new URL(url, window.location.origin).searchParams.get(
        'category',
    );
    const id = raw ? Number(raw) : NaN;

    return Number.isFinite(id) ? id : null;
}

export function FileGrievanceWizard({
    onFiled,
}: {
    onFiled: (ref: string, contact: string) => void;
}) {
    const gp = useGrievanceText();
    const page = usePage();

    const [step, setStep] = useState(1);
    const [captchaToken, setCaptchaToken] = useState('');
    const { form, setField, setFields, setMetadata, reset } = useGrievanceForm({
        category_id: readCategoryFromUrl(page.url),
    });
    const files = usePendingFiles();
    const submission = useSubmitGrievance({
        consentMessage: gp.consentRequired,
    });

    const totalSteps: number = gp.steps.length;
    const canContinue = canProceed(step, form, { filesValid: files.allValid });

    function fileAnother() {
        reset();
        files.clear();
        submission.reset();
        setCaptchaToken('');
        setStep(1);
    }

    if (submission.confirmation) {
        return (
            <ConfirmationCard
                confirmation={submission.confirmation}
                onTrack={() =>
                    onFiled(
                        submission.confirmation!.trackingNumber,
                        getTrackingContact(form),
                    )
                }
                onFileAnother={fileAnother}
            />
        );
    }

    const stepProps = { form, setField };

    return (
        <Card
            className="border"
            style={{
                borderColor: 'var(--border)',
                background: 'var(--bg-raised)',
            }}
        >
            <CardContent className="p-4 md:p-6 3xl:p-10">
                <StepIndicator step={step} />

                {step === 1 && (
                    <DetailsStep {...stepProps} setMetadata={setMetadata} />
                )}
                {step === 2 && (
                    <LocationStep {...stepProps} setFields={setFields} />
                )}
                {step === 3 && <PriorActionsStep {...stepProps} />}
                {step === 4 && (
                    <AttachmentsStep
                        files={files.files}
                        onAdd={files.add}
                        onRemove={files.remove}
                    />
                )}
                {step === 5 && <ContactStep {...stepProps} />}
                {step === 6 && (
                    <ReviewStep
                        {...stepProps}
                        files={files.files}
                        error={submission.error}
                        onCaptcha={setCaptchaToken}
                    />
                )}

                <div className="mt-4 flex items-center justify-between">
                    <Button
                        variant="ghost"
                        disabled={step === 1}
                        onClick={() => setStep((s) => s - 1)}
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        <ArrowLeft className="mr-1 h-4 w-4" /> {gp.back}
                    </Button>

                    {step < totalSteps ? (
                        <Button
                            disabled={!canContinue}
                            onClick={() => setStep((s) => s + 1)}
                            style={{
                                background: 'var(--accent)',
                                color: '#FFFFFF',
                            }}
                        >
                            {gp.continue}{' '}
                            <ArrowRight className="ml-1 h-4 w-4" />
                        </Button>
                    ) : (
                        <Button
                            disabled={
                                submission.submitting ||
                                !captchaToken ||
                                !form.complainant_acknowledged
                            }
                            onClick={() =>
                                submission.submit(
                                    form,
                                    files.validFiles,
                                    captchaToken,
                                )
                            }
                            style={{
                                background: 'var(--accent)',
                                color: '#FFFFFF',
                            }}
                        >
                            {submission.submitting ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />{' '}
                                    {gp.submitting}
                                </>
                            ) : (
                                <>
                                    {gp.submit}{' '}
                                    <ArrowRight className="ml-1 h-4 w-4" />
                                </>
                            )}
                        </Button>
                    )}
                </div>
            </CardContent>

            <SimilarGrievanceDialog
                open={submission.dialogOpen}
                onOpenChange={submission.setDialogOpen}
                matches={submission.matches}
                submitting={submission.submitting}
                onCancel={submission.cancelSimilar}
                onConfirm={() => {
                    submission.setDialogOpen(false);
                    void submission.submit(
                        form,
                        files.validFiles,
                        captchaToken,
                        true,
                    );
                }}
            />
        </Card>
    );
}
