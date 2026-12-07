import { Loader2 } from 'lucide-react';
import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { useGrievanceText } from '@modules/Frontend/hooks/use-grievance-text';
import type { SimilarGrievanceMatch } from '@modules/Frontend/types/grievance-form';

export function SimilarGrievanceDialog({
    open,
    onOpenChange,
    matches,
    submitting,
    onCancel,
    onConfirm,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    matches: SimilarGrievanceMatch[];
    submitting: boolean;
    onCancel: () => void;
    onConfirm: () => void;
}) {
    const gp = useGrievanceText();

    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>
                        {gp.similarGrievanceTitle}
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                        {gp.similarGrievanceDescription}
                    </AlertDialogDescription>
                </AlertDialogHeader>

                <div className="max-h-60 space-y-3 overflow-y-auto">
                    {matches.map((m, index) => {
                        if (!(
                            m.category ||
                            m.district ||
                            m.incident_date ||
                            m.location_description
                        )) {
                            return null;
                        }

                        return (
                            <div
                                key={`${m.category}-${m.incident_date}-${index}`}
                                className="rounded-md border p-3 text-sm"
                            >
                                {m.category && (
                                    <p>
                                        <strong>
                                            {gp.similarGrievanceCategory}:
                                        </strong>{' '}
                                        {m.category}
                                    </p>
                                )}
                                {m.district && (
                                    <p>
                                        <strong>
                                            {gp.similarGrievanceDistrict}:
                                        </strong>{' '}
                                        {m.district}
                                    </p>
                                )}
                                {m.incident_date && (
                                    <p>
                                        <strong>
                                            {gp.similarGrievanceDate}:
                                        </strong>{' '}
                                        {m.incident_date}
                                    </p>
                                )}
                                {m.location_description && (
                                    <p>
                                        <strong>
                                            {gp.similarGrievanceLocation}:
                                        </strong>{' '}
                                        {m.location_description}
                                    </p>
                                )}
                            </div>
                        );
                    })}
                </div>

                <AlertDialogFooter>
                    <AlertDialogCancel onClick={onCancel}>
                        {gp.cancelSimilarSubmission}
                    </AlertDialogCancel>
                    <Button
                        type="button"
                        disabled={submitting}
                        onClick={onConfirm}
                        style={{
                            background: 'var(--accent)',
                            color: '#FFFFFF',
                        }}
                    >
                        {submitting ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : null}
                        {gp.submitAnyway}
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
