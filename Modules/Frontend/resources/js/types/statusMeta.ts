import type {
    FileText
} from 'lucide-react';
import {
    STATUS_LABELS,
    STATUS_VISUALS,
} from '@modules/Frontend/constants/grievance';
import type { GrievanceStatus } from '@modules/Frontend/types/grievance';

export interface StatusVisual {
    color: string;
    bg: string;
    description: string;
    icon: typeof FileText;
}

export type StatusMetaMap = Record<
    GrievanceStatus,
    StatusVisual & { label: string }
>;

export const STATUS_META = (
    Object.keys(STATUS_VISUALS) as GrievanceStatus[]
).reduce((acc, status) => {
    acc[status] = { ...STATUS_VISUALS[status], label: STATUS_LABELS[status] };

    return acc;
}, {} as StatusMetaMap);
