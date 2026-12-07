import { useCallback, useEffect, useRef, useState } from 'react';
import { trackGrievance } from '@modules/Frontend/lib/grievance/api';
import type { TrackedGrievance } from '@modules/Frontend/types/grievance';

export function useTrackGrievance(
    prefillRef: string | null,
    prefillContact: string,
) {
    const [loading, setLoading] = useState(false);
    const [notFound, setNotFound] = useState(false);
    const [grievance, setGrievance] = useState<TrackedGrievance | null>(null);
    // Ignore responses from stale requests (user clicks Track twice quickly).
    const requestId = useRef(0);

    const track = useCallback(async (reference: string, contact: string) => {
        if (!reference.trim()) {
            return;
        }

        const id = ++requestId.current;
        setLoading(true);
        setNotFound(false);
        setGrievance(null);

        try {
            const result = await trackGrievance(reference, contact);

            if (id !== requestId.current) {
                return;
            }

            setGrievance(
                result
                    ? {
                          ...result,
                          tracking_contact:
                              contact.trim() ||
                              (reference.includes('@') ||
                              /^[+\d\s().-]+$/.test(reference)
                                  ? reference.trim()
                                  : ''),
                      }
                    : null,
            );
            setNotFound(!result);
        } catch {
            if (id === requestId.current) {
                setNotFound(true);
            }
        } finally {
            if (id === requestId.current) {
                setLoading(false);
            }
        }
    }, []);

    // Auto-track after filing.
    useEffect(() => {
        if (!prefillRef) {
            return;
        }

        const timer = window.setTimeout(
            () => void track(prefillRef, prefillContact),
            0,
        );

        return () => window.clearTimeout(timer);
    }, [prefillRef, prefillContact, track]);

    const recordSatisfaction = useCallback(
        (response: 'satisfied' | 'not_satisfied', recordedAt: string) => {
            setGrievance((g) =>
                g
                    ? {
                          ...g,
                          complainant_satisfaction: response,
                          complainant_satisfaction_at: recordedAt,
                      }
                    : g,
            );
        },
        [],
    );

    return {
        loading,
        notFound,
        grievance,
        track,
        recordSatisfaction,
    };
}
