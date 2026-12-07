import {
    CheckCircle2,
    ClipboardCheck,
    Clock,
    FileText,
    RefreshCw,
    ShieldAlert,
    UserCheck,
    XCircle,
} from 'lucide-react';
import type {
    StatusVisual,
} from '@modules/Frontend/types/grievance';
import type { GrievanceStatus } from '@modules/Frontend/types/grievance';


export const MAX_ATTACHMENTS = 5;
export const MAX_ATTACHMENT_MB = 8;
export const ACCEPTED_MIME_TYPES = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/heic',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'audio/mpeg',
    'audio/wav',
    'audio/x-m4a',
    'video/mp4',
    'video/quicktime',
    'video/x-msvideo',
];

export const WARNING = '#B8860B';
export const DANGER = '#B3261E';
export const STATUS_VISUALS: Record<GrievanceStatus, StatusVisual> = {
    submitted: {
        color: 'var(--text-secondary)',
        bg: 'var(--bg-raised)',
        description: 'Received and waiting to be reviewed.',
        icon: FileText,
    },
    acknowledged: {
        color: 'var(--accent-dark)',
        bg: 'var(--bg-raised)',
        description: 'A district officer has reviewed your case.',
        icon: ClipboardCheck,
    },
    allocated_division: {
        color: 'var(--accent-dark)',
        bg: 'var(--bg-raised)',
        description: 'Sent to the responsible division.',
        icon: UserCheck,
    },
    allocated_section: {
        color: 'var(--accent-dark)',
        bg: 'var(--bg-raised)',
        description: 'Sent to the responsible section.',
        icon: UserCheck,
    },
    reallocation_required: {
        color: WARNING,
        bg: 'rgba(184,134,11,0.08)',
        description: 'The case is being reassigned to the appropriate office.',
        icon: RefreshCw,
    },
    assigned_officer: {
        color: 'var(--accent-dark)',
        bg: 'var(--bg-raised)',
        description: 'An investigating officer has been assigned.',
        icon: UserCheck,
    },
    assigned: {
        color: 'var(--accent-dark)',
        bg: 'var(--bg-raised)',
        description: 'Assigned to the responsible office.',
        icon: UserCheck,
    },
    in_progress: {
        color: 'var(--accent-dark)',
        bg: 'var(--bg-raised)',
        description: 'Work on your case is underway.',
        icon: Clock,
    },
    pending_approval: {
        color: 'var(--accent-dark)',
        bg: 'var(--bg-raised)',
        description: 'The case is awaiting final approval.',
        icon: ClipboardCheck,
    },
    escalated: {
        color: DANGER,
        bg: 'rgba(179,38,30,0.08)',
        description: 'Raised to a higher office for action.',
        icon: ShieldAlert,
    },
    resolved: {
        color: 'var(--resolved)',
        bg: 'var(--resolved-bg)',
        description: 'An outcome has been recorded for your case.',
        icon: CheckCircle2,
    },
    closed: {
        color: 'var(--resolved)',
        bg: 'var(--resolved-bg)',
        description: 'This case is closed.',
        icon: CheckCircle2,
    },
    rejected: {
        color: DANGER,
        bg: 'rgba(179,38,30,0.08)',
        description: 'This case could not be actioned. See the note below.',
        icon: XCircle,
    },
    reopened: {
        color: WARNING,
        bg: 'rgba(184,134,11,0.08)',
        description: 'This case has been reopened for further action.',
        icon: RefreshCw,
    },
};
export const STATUS_LABELS: Record<GrievanceStatus, string> = {
    submitted: 'Submitted',
    acknowledged: 'Acknowledged',
    allocated_division: 'Allocated to division',
    allocated_section: 'Allocated to section',
    reallocation_required: 'Reallocation required',
    assigned_officer: 'Assigned to officer',
    assigned: 'Assigned',
    in_progress: 'In progress',
    pending_approval: 'Pending final approval',
    escalated: 'Escalated',
    resolved: 'Resolved',
    closed: 'Closed',
    rejected: 'Rejected',
    reopened: 'Reopened',
};
export const STATUS_ORDER: GrievanceStatus[] = [
    'submitted',
    'acknowledged',
    'allocated_division',
    'allocated_section',
    'assigned_officer',
    'assigned',
    'in_progress',
    'pending_approval',
    'resolved',
    'closed',
];
