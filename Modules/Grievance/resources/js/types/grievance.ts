import type {
    CategoryOption,
    ChannelOption,
    DistrictOption,
    LookupOption,
    SectionOption,
    OfficerOption,
} from '@modules/Grievance/Lookup/lookup';
import type { Grievance } from '@modules/Grievance/pages/Grievances/columns';

export interface InvestigationActivity {
    description: string;
    date: string;
    persons_involved: string;
    findings: string;
    document_indexes: number[];
    supporting_files?: File[];
    supporting_documents?: {
        original_name: string;
        download_url: string;
    }[];
}

export interface GrievanceFormProps {
    grievance: Grievance | null;
    categories: CategoryOption[];
    channels: ChannelOption[];
    districts: DistrictOption[];
    divisions: LookupOption[];
    sections: SectionOption[];
    offices?: LookupOption[];
    officers?: OfficerOption[];
    projectTypes?: ProjectTypeOption[];
    projects?: ProjectOption[];
    roleOptions?: RoleOption[];
    workflowStep?: WorkflowStep | null;
    workflowActions?: WorkflowAction[];
    resolutionDraft?: ResolutionDraft | null;
    readOnly?: boolean;
}

export interface ProjectTypeOption {
    id: number;
    code: string;
    name: string;
    category: string;
    assigned_role: string[];
    office: string;
}

export interface ProjectOption {
    id: number;
    code: string;
    title: string;
    status: string;
    project_type_id: number;
    project_type: ProjectTypeOption;
    district_id: number;
    district_name: string;
    division_id: number;
    division_name: string;
}

export interface RoleOption {
    id: number;
    name: string;
    code: string;
}

export interface WorkflowStep {
    id: number;
    step_number: number;
    name: string;
    description: string | null;
    action_type: string;
    role_name: string | null;
    approver_user_id: number | null;
    rejection_action: string;
    rejection_target_step: number | null;
    approval_target_step: number | null;
    approval_action: string;
}
export interface WorkflowDocument {
    id: number;
    original_name: string;
    mime_type: string;
    document_type: string;
    download_url: string;
}

export interface WorkflowAction {
    id: number;
    decision: string;
    reason: string | null;
    data: Record<string, unknown> | null;
    from_step: string | null;
    from_step_number: number | null;
    to_step: string | null;
    actor: string | null;
    actor_id: number | null;
    handover?: {
        user: string;
        role: string;
        project: string | null;
    } | null;
    created_at: string;
    documents: WorkflowDocument[];
}

export interface ResolutionDraft {
    resolution_text: string;
}

export interface FormValues {
    grievance_category_id: string;
    channel_id: string;
    district_id: string;
    division_id: string;
    section_id: string;
    priority: 'low' | 'normal' | 'high';
    is_anonymous: '1' | '0';
    complainant_name: string;
    complainant_title: string;
    complainant_first_name: string;
    complainant_surname: string;
    complainant_phone: string;
    complainant_email: string;
    complainant_address: string;
    complainant_postcode: string;
    complainant_mobile_phone: string;
    complainant_acknowledged: '1' | '0';
    complainant_signature_name: string;
    complainant_signature_date: string;
    preferred_contact_method: string;
    informal_resolution_attempted: string;
    informal_resolution_details: string;
    is_previously_lodged: string;
    previous_grievance_details: string;
    lodged_with_other_agency: string;
    other_agency_name: string;
    incident_date: string;
    people_involved: string;
    requested_resolution: string;
    description: string;
    remarks: string;
    location_description: string;
    latitude: string;
    longitude: string;
    attachments: File[];
    documents: File[];
    acknowledgement_document: File | null;
    resolution_html: string;
    remove_attachment_ids: number[];
    officer_id: string;
    office_id: string;
    officer_role: string;
    workflow_decision: 'approve' | 'reject' | 'acknowledge' | 'record_finding';
    workflow_data: Record<string, string>;
    investigation_activities: InvestigationActivity[];
}
export type Option = { value: string; label: string };
export type WorkflowDecision =
    'approve' | 'reject' | 'acknowledge' | 'record_finding';

export type RegisterFormProps = Pick<
    GrievanceFormProps,
    'categories' | 'channels' | 'districts' | 'divisions' | 'sections'
>;

export type ReviewFormProps = Omit<
    GrievanceFormProps,
    'grievance' | 'categories' | 'districts'
> & {
    grievance: Grievance;
};

export interface RegisterFormValues {
    grievance_category_id: string;
    channel_id: string;
    district_id: string;
    division_id: string;
    section_id: string;
    priority: 'low' | 'normal' | 'high';
    is_anonymous: '1' | '0';
    complainant_name: string;
    complainant_title: string;
    complainant_first_name: string;
    complainant_surname: string;
    complainant_phone: string;
    complainant_email: string;
    complainant_address: string;
    complainant_postcode: string;
    complainant_mobile_phone: string;
    complainant_acknowledged: '1' | '0';
    complainant_signature_name: string;
    complainant_signature_date: string;
    preferred_contact_method: string;
    informal_resolution_attempted: string;
    informal_resolution_details: string;
    is_previously_lodged: string;
    previous_grievance_details: string;
    lodged_with_other_agency: string;
    other_agency_name: string;
    incident_date: string;
    people_involved: string;
    requested_resolution: string;
    description: string;
    remarks: string;
    location_description: string;
    latitude: string;
    longitude: string;
    attachments: File[];
}

export interface WorkflowFormValues {
    division_id: string;
    section_id: string;
    office_id: string;
    officer_role: string;
    officer_id: string;
    project_id: string;
    remarks: string;
    documents: File[];
    acknowledgement_document: File | null;
    resolution_html: string;
    workflow_decision: WorkflowDecision;
    workflow_data: Record<string, string>;
    investigation_activities: InvestigationActivity[];
}
