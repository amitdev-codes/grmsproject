import type { FileText } from 'lucide-react';
import type { StatusMetaMap } from '@modules/Frontend/types/statusMeta';

export type GrievanceStatus =
    | 'submitted'
    | 'acknowledged'
    | 'allocated_division'
    | 'allocated_section'
    | 'reallocation_required'
    | 'assigned_officer'
    | 'assigned'
    | 'in_progress'
    | 'pending_approval'
    | 'escalated'
    | 'resolved'
    | 'closed'
    | 'rejected'
    | 'reopened';
export type Priority = 'low' | 'normal' | 'medium' | 'high' | 'sensitive';

export interface ApiCategory {
    id: number;
    name: string;
    name_st: string;
    slug: string;
    icon: string | null;
    is_sensitive: boolean;
    form_fields?: { key: string; label: string; placeholder?: string }[];
}

export interface ApiDistrict {
    id: number;
    name: string;
    name_st?: string | null;
    division_id?: number | null;
    division_name?: string | null;
}

export interface StatusHistoryEntry {
    id: number;
    from_status: GrievanceStatus | null;
    to_status: GrievanceStatus;
    note: string | null;
    changed_at: string; // ISO
}

export interface TrackingTimelineEntry {
    id: string;
    kind: 'status' | 'registered' | 'acknowledged' | 'in_progress' | 'workflow';
    status: GrievanceStatus | null;
    stage: string;
    actor_role: string | null;
    note: string | null;
    changed_at: string;
}

export interface GrievanceMessageT {
    id: number;
    sender: 'citizen' | 'officer';
    body: string;
    created_at: string; // ISO
}

export interface EscalationT {
    id: number;
    level: string; // e.g. "Zonal Officer" | "Regional Head" | "Director"
    reason: string;
    escalated_at: string; // ISO
}

export interface ResolutionT {
    id: number;
    summary: string;
    resolved_at: string; // ISO
}

export interface AttachmentT {
    id: number;
    url: string;
    original_filename: string;
}

export interface TrackedGrievance {
    tracking_number: string;
    reference_number: string | null;
    tracking_contact?: string;
    status: GrievanceStatus;
    priority: Priority;
    category_name: string;
    division_name: string | null;
    section_name: string | null;
    description: string;
    location_description: string | null;
    sla_due_at: string | null;
    satisfaction_rating: number | null;
    complainant_satisfaction: 'satisfied' | 'not_satisfied' | null;
    complainant_satisfaction_at: string | null;
    history: StatusHistoryEntry[];
    timeline: TrackingTimelineEntry[];
    messages: GrievanceMessageT[];
    escalation: EscalationT | null;
    resolution: ResolutionT | null;
    attachments: AttachmentT[];
}
export interface PendingFile {
    id: string;
    file: File;
    previewUrl: string;
    error: string | null;
}

export interface StatusVisual {
    color: string;
    bg: string;
    description: string;
    icon: typeof FileText;
}
export interface GrievanceMetaContextValue {
    categories: ApiCategory[];
    districts: ApiDistrict[];
    statusMeta: StatusMetaMap;
    statusOrder: GrievanceStatus[];
    loading: boolean;
    error: string | null;
}
