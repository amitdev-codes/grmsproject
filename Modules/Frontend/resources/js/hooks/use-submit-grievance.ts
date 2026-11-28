import { useCallback, useState } from 'react';
import {
    checkSimilarGrievances,
    submitGrievance,
} from '@modules/Frontend/lib/grievance/api';
import { getContactName } from '@modules/Frontend/lib/grievance/contact';
import { SimilarGrievanceConfirmationRequired } from '@modules/Frontend/lib/grievance/errors';
import type {
    SimilarGrievanceMatch,
    SubmissionConfirmation,
    SubmitFields,
} from '@modules/Frontend/types/grievance-form';

const EMPTY_MATCH: SimilarGrievanceMatch = {
    category: null,
    district: null,
    incident_date: null,
    location_description: null,
};

export function useSubmitGrievance({
    consentMessage,
}: {
    consentMessage: string;
}) {
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [confirmation, setConfirmation] =
        useState<SubmissionConfirmation | null>(null);
    const [matches, setMatches] = useState<SimilarGrievanceMatch[]>([]);
    const [dialogOpen, setDialogOpen] = useState(false);

    const submit = useCallback(
        async (
            form: SubmitFields,
            files: File[],
            captchaToken: string,
            similarConfirmed = false,
        ) => {
            if (!form.complainant_acknowledged) {
                setError(consentMessage);

                return;
            }

            setSubmitting(true);
            setError(null);

            try {
                const fields: SubmitFields = {
                    ...form,
                    complainant_signature_name: form.is_anonymous
                        ? ''
                        : getContactName(form),
                    complainant_signature_date: new Date()
                        .toISOString()
                        .slice(0, 10),
                };

                if (!similarConfirmed) {
                    const found = await checkSimilarGrievances(fields);

                    if (found.length > 0) {
                        setMatches(found);
                        setDialogOpen(true);

                        return;
                    }
                }

                const result = await submitGrievance(
                    fields,
                    files,
                    captchaToken,
                    similarConfirmed,
                );

                setConfirmation({
                    trackingNumber: result.tracking_number,
                    referenceNumber: result.reference_number,
                    slaDue: result.sla_due_at,
                });
            } catch (e) {
                if (e instanceof SimilarGrievanceConfirmationRequired) {
                    // Server-side duplicate detection fired; show the dialog without details.
                    setMatches([EMPTY_MATCH]);
                    setDialogOpen(true);
                } else {
                    setError(
                        e instanceof Error
                            ? e.message
                            : 'We could not submit your grievance. Please try again.',
                    );
                }
            } finally {
                setSubmitting(false);
            }
        },
        [consentMessage],
    );

    /** Dialog "No, cancel". */
    const cancelSimilar = useCallback(() => {
        setMatches([]);
        setDialogOpen(false);
    }, []);

    /** After "File another" / full form reset. */
    const reset = useCallback(() => {
        setConfirmation(null);
        setMatches([]);
        setDialogOpen(false);
        setError(null);
    }, []);

    return {
        submit,
        submitting,
        error,
        confirmation,
        matches,
        dialogOpen,
        setDialogOpen,
        cancelSimilar,
        reset,
    };
}
