import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { DANGER } from '@modules/Frontend/constants/grievance';

export function MetaLoadingState() {
    return (
        <div className="flex flex-col items-center justify-center gap-3 py-20 text-center">
            <Loader2
                className="h-6 w-6 animate-spin"
                style={{ color: 'var(--text-secondary)' }}
            />
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                Loading form options...
            </p>
        </div>
    );
}

export function MetaErrorState({ message }: { message: string }) {
    return (
        <Alert
            style={{ borderColor: DANGER, background: 'rgba(179,38,30,0.06)' }}
        >
            <AlertTriangle className="h-4 w-4" style={{ color: DANGER }} />
            <AlertDescription style={{ color: DANGER }}>
                {message}
            </AlertDescription>
        </Alert>
    );
}
