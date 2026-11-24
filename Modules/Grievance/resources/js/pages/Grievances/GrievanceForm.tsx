import { FileDropzone } from '@/components/file-dropzone'; // adjust path if it lives elsewhere in your tree
import { Select2Field, StatusField, TextField } from '@/components/form-fields';
import { PhoneField } from '@/components/form-fields/phone-field';
import { FormLayout } from '@/components/form-layout';
import { RichTextEditor } from '@/components/rich-text-editor';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { rules, validateForm } from '@/lib/validation';
import { statusLabel, statusVariant } from '@/types/grievance-status';
import { router, useForm, usePage } from '@inertiajs/react';
import { Download, FileWarning, LocateFixed, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { route } from 'ziggy-js';
import type { Grievance } from './columns';

interface LookupOption {
    id: number;
    name: string;
}
interface CategoryOption {
    id: number;
    name_en: string;
    name_st: string;
    division_id: number | null;
    is_sensitive: boolean;
}
interface ChannelOption {
    id: number;
    code: string;
    name: string;
}
interface DistrictOption {
    id: number;
    name: string;
}
interface SectionOption {
    id: number;
    name: string;
    division_id: number;
}
interface OfficerOption {
    id: number;
    name: string;
    division_id: number | null;
    section_id: number | null;
}

interface GrievanceFormProps {
    grievance: Grievance | null;
    categories: CategoryOption[];
    channels: ChannelOption[];
    districts: DistrictOption[];
    divisions: LookupOption[];
    sections: SectionOption[];
    officers?: OfficerOption[];
    workflowStep?: {
        id: number;
        name: string;
        description: string | null;
        action_type: string;
        role_name: string | null;
        approver_user_id: number | null;
        rejection_action: string;
        rejection_target_step: number | null;
        approval_target_step: number | null;
    } | null;
    workflowActions?: {
        id: number;
        decision: string;
        reason: string | null;
        data: Record<string, string | number | boolean> | null;
        from_step: string | null;
        to_step: string | null;
        actor: string | null;
        created_at: string;
        documents: {
            id: number;
            original_name: string;
            mime_type: string;
            document_type: string;
            download_url: string;
        }[];
    }[];
    resolutionDraft?: { resolution_text: string } | null;
}

interface FormValues {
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
    workflow_decision: 'approve' | 'reject' | 'acknowledge' | 'record_finding';
    workflow_data: Record<string, string>;
}

export default function Form({
    grievance = null,
    categories,
    channels,
    districts,
    divisions,
    sections,
    officers = [],
    workflowStep = null,
    workflowActions = [],
    resolutionDraft = null,
}: GrievanceFormProps) {
    'use no memo';

    const isEdit = grievance !== null && grievance !== undefined && Boolean(grievance.id);
    const referenceNo = grievance?.reference_no ?? '';
    const { t } = useTranslation();
    const page = usePage();
    const user = page.props.auth.user;
    const roles =
        page.props.auth.user?.role_names
            ?.split(',')
            .map((role) => role.trim()) ?? [];
    const canSave =
        !isEdit ||
        roles.some((role) =>
            ['Super Admin', 'IT Admin', 'Admin', 'Developer'].includes(role),
        );
    const isWorkflowApprover =
        !!workflowStep &&
        ((workflowStep.approver_user_id !== null &&
            workflowStep.approver_user_id === user?.id) ||
            (workflowStep.approver_user_id === null &&
                !!workflowStep.role_name &&
                roles.includes(workflowStep.role_name)));
    const canOperateWorkflow =
        !!grievance &&
        isWorkflowApprover &&
        !['rejected', 'closed'].includes(grievance.status) &&
        (grievance.status !== 'resolved' ||
            workflowStep?.action_type === 'monitoring') &&
        (!['prepare_resolution', 'investigation', 'acknowledge'].includes(
            workflowStep?.action_type ?? '',
        ) ||
            grievance.assigned_officer_id === user?.id) &&
        (workflowStep?.action_type !== 'review' ||
            workflowStep.role_name !== 'Helpdesk Officer' ||
            grievance.assigned_officer_id === user?.id);
    const [locating, setLocating] = useState(false);
    const [locError, setLocError] = useState<string | null>(null);
    const [workflowSubmitting, setWorkflowSubmitting] = useState(false);
    const caseManagement = grievance ? grievance.case_management : null;
    const caseValue = (field: string): string => {
        const value = caseManagement ? caseManagement[field] : null;

        if (Array.isArray(value)) {
            return value.join(',');
        }

        if (typeof value === 'boolean') {
            return value ? '1' : '0';
        }

        return value == null ? '' : String(value);
    };

    const setWorkflowValue = (field: string, value: string) => {
        setData('workflow_data', {
            ...data.workflow_data,
            [field]: value,
        });
    };
    const workflowPayload = () => ({
        ...data.workflow_data,
        investigation_strategy: data.workflow_data.investigation_strategy
            .split(',')
            .filter(Boolean),
        recommendations: data.workflow_data.recommendations
            .split(',')
            .filter(Boolean),
    });

    const {
        data,
        setData,
        post,
        transform,
        processing,
        errors,
        setError,
        clearErrors,
    } = useForm<FormValues>({
        grievance_category_id: grievance?.category?.id
            ? String(grievance.category.id)
            : '',
        channel_id: grievance?.channel?.id ? String(grievance.channel.id) : '',
        district_id: grievance?.district?.id
            ? String(grievance.district.id)
            : '',
        division_id: grievance?.division?.id
            ? String(grievance.division.id)
            : '',
        section_id: grievance?.section?.id ? String(grievance.section.id) : '',
        priority: grievance?.priority ?? 'normal',
        is_anonymous: grievance?.is_anonymous ? '1' : '0',
        complainant_name: grievance?.complainant_name ?? '',
        complainant_title: grievance?.complainant_title ?? '',
        complainant_first_name: grievance?.complainant_first_name ?? '',
        complainant_surname: grievance?.complainant_surname ?? '',
        complainant_phone: grievance?.complainant_phone ?? '',
        complainant_email: grievance?.complainant_email ?? '',
        complainant_address: grievance?.complainant_address ?? '',
        complainant_postcode: grievance?.complainant_postcode ?? '',
        complainant_mobile_phone: grievance?.complainant_mobile_phone ?? '',
            complainant_acknowledged: grievance?.complainant_acknowledged ? '1' : '0',
            complainant_signature_name: grievance?.complainant_signature_name ?? '',
            complainant_signature_date:
                grievance?.complainant_signature_date ?? new Date().toISOString().slice(0, 10),
        preferred_contact_method: grievance?.preferred_contact_method ?? '',
        informal_resolution_attempted:
            grievance?.informal_resolution_attempted == null
                ? ''
                : grievance.informal_resolution_attempted
                  ? '1'
                  : '0',
        informal_resolution_details:
            grievance?.informal_resolution_details ?? '',
        is_previously_lodged: grievance?.is_previously_lodged ? '1' : '0',
        previous_grievance_details: grievance?.previous_grievance_details ?? '',
        lodged_with_other_agency:
            grievance?.lodged_with_other_agency == null
                ? ''
                : grievance.lodged_with_other_agency
                  ? '1'
                  : '0',
        other_agency_name: grievance?.other_agency_name ?? '',
        incident_date: grievance?.incident_date ?? '',
        people_involved: grievance?.people_involved ?? '',
        requested_resolution: grievance?.requested_resolution ?? '',
        description: grievance?.description ?? '',
        remarks: grievance?.remarks ?? '',
        location_description: grievance?.location_description ?? '',
        latitude: '',
        longitude: '',
        attachments: [],
        documents: [],
        acknowledgement_document: null,
        resolution_html: resolutionDraft?.resolution_text ?? '',
        remove_attachment_ids: [],
        officer_id: '',
        workflow_decision:
            workflowStep?.action_type === 'informal_resolution'
                ? 'reject'
                : workflowStep?.action_type === 'acknowledge' ||
                    (grievance?.status === 'assigned_officer' &&
                        ['prepare_resolution', 'investigation'].includes(
                            workflowStep?.action_type ?? '',
                        ))
                  ? 'acknowledge'
                  : 'approve',
        workflow_data: {
            informal_outcome: caseValue('informal_outcome'),
            severity: '',
            repeat_case: '',
            requested_remedy: '',
            corrective_action: '',
            action_owner: '',
            action_due_at: '',
            acceptance: '',
            satisfaction_rating: '',
            external_review_requested: caseValue('external_review_requested'),
            referral_authority: caseValue('referral_authority'),
            referral_date: caseValue('referral_date'),
            monitoring_notes: '',
            case_received_at:
                caseValue('case_received_at') ||
                new Date().toISOString().slice(0, 10),
            lodged_via: caseValue('lodged_via'),
            registered_on_register: caseValue('registered_on_register'),
            registration_not_done_reason: caseValue(
                'registration_not_done_reason',
            ),
            grievance_type: caseValue('grievance_type'),
            nature_of_grievance: caseValue('nature_of_grievance'),
            nature_other: caseValue('nature_other'),
            relevant_manager: caseValue('relevant_manager'),
            is_appropriate_division_section: caseValue(
                'is_appropriate_division_section',
            ),
            referred_to_appropriate_section: caseValue(
                'referred_to_appropriate_section',
            ),
            section_referral_date: caseValue('section_referral_date'),
            section_referral_reason: caseValue('section_referral_reason'),
            allocation_notes: caseValue('allocation_notes'),
            approval_status: caseValue('approval_status'),
            approval_not_approved_reason: caseValue(
                'approval_not_approved_reason',
            ),
            approval_decision: caseValue('approval_decision'),
            acknowledgement_date:
                caseValue('acknowledgement_date') ||
                new Date().toISOString().slice(0, 10),
            proposed_timeframe: caseValue('proposed_timeframe'),
            proposed_resolution_due_date: caseValue(
                'proposed_resolution_due_date',
            ),
            sufficient_information: caseValue('sufficient_information'),
            additional_information_required: caseValue(
                'additional_information_required',
            ),
            additional_information_requested_at: caseValue(
                'additional_information_requested_at',
            ),
            investigation_strategy: caseValue('investigation_strategy'),
            investigation_strategy_other: caseValue(
                'investigation_strategy_other',
            ),
            investigation_stages: caseValue('investigation_stages'),
            finding_date: new Date().toISOString().slice(0, 10),
            finding: '',
            recommendations: caseValue('recommendations'),
            recommendation_other: caseValue('recommendation_other'),
            recommendation_description: caseValue('recommendation_description'),
            decision_communicated_at:
                caseValue('decision_communicated_at') ||
                new Date().toISOString().slice(0, 10),
            complainant_satisfied: caseValue('complainant_satisfied'),
            external_review_advised: caseValue('external_review_advised'),
            register_updated: caseValue('register_updated'),
            register_update_reason: caseValue('register_update_reason'),
            register_notes: caseValue('register_notes'),
            complainant_acknowledged: caseValue('complainant_acknowledged'),
            signature_available: caseValue('signature_available'),
            signature_unavailable_reason: caseValue(
                'signature_unavailable_reason',
            ),
            complainant_signature_date:
                caseValue('complainant_signature_date') ||
                new Date().toISOString().slice(0, 10),
        },
    });

    const isAnonymous = data.is_anonymous === '1';

    const workflowAction = () => {
        clearErrors();

        const requestOptions = {
            preserveScroll: true,
            forceFormData: true,
            onStart: () => setWorkflowSubmitting(true),
            onFinish: () => setWorkflowSubmitting(false),
            onError: (validationErrors: Record<string, string>) =>
                setError(validationErrors as Record<keyof FormValues, string>),
        };

        if (data.workflow_decision === 'reject') {
            if (!data.remarks.trim()) {
                setError('remarks', 'Rejection remarks are required.');

                return;
            }

            router.post(
                route('grievances.workflow-action', grievance!.id),
                {
                    decision: data.workflow_decision,
                    reason: data.remarks,
                    documents: data.documents,
                    acknowledgement_document: data.acknowledgement_document,
                    workflow_data: workflowPayload(),
                },
                requestOptions,
            );

            return;
        }

        if (data.workflow_decision === 'acknowledge') {
            router.post(
                route('grievances.workflow-action', grievance!.id),
                {
                    decision: data.workflow_decision,
                    reason: data.remarks,
                    documents: data.documents,
                    acknowledgement_document: data.acknowledgement_document,
                    workflow_data: workflowPayload(),
                },
                requestOptions,
            );

            return;
        }

        if (!workflowStep) {
            setError('remarks', 'There is no active configured workflow step.');

            return;
        }

        router.post(
            route('grievances.workflow-action', grievance!.id),
            {
                decision: data.workflow_decision,
                division_id: data.division_id,
                section_id: data.section_id,
                officer_id: data.officer_id,
                resolution_html: data.resolution_html,
                reason: data.remarks,
                documents: data.documents,
                acknowledgement_document: data.acknowledgement_document,
                workflow_data: workflowPayload(),
            },
            requestOptions,
        );
    };

    const resolve = () => {
        if (!data.resolution_html.trim()) {
            setError('resolution_html', 'Resolution draft is required.');

            return;
        }

        workflowAction();
    };

    const startInvestigation = () => {
        router.post(
            route('grievances.start-investigation', grievance!.id),
            { remarks: data.remarks },
            { preserveScroll: true },
        );
    };

    const submit = (e: React.SyntheticEvent) => {
        e.preventDefault();

        const clientErrors = validateForm(data, {
            grievance_category_id: [rules.required()],
            channel_id: [rules.required()],
            district_id: [rules.required()],
            description: [rules.required()],
        });

        if (!isEdit && data.complainant_acknowledged !== '1') {
            clientErrors.complainant_acknowledged =
                'Confirm the complainant acknowledgement before lodging this grievance.';
        }

        if (Object.keys(clientErrors).length > 0) {
            setError(clientErrors as Record<keyof FormValues, string>);

            return;
        }

        clearErrors();

        const url = isEdit
            ? route('grievances.update', grievance!.id)
            : route('grievances.store');

        transform((formData) => ({
            ...formData,
            division_id: formData.division_id || null,
            section_id: formData.section_id || null,
            complainant_name: isAnonymous
                ? null
                : [
                      formData.complainant_title,
                      formData.complainant_first_name,
                      formData.complainant_surname,
                  ]
                      .filter(Boolean)
                      .join(' ') ||
                  formData.complainant_name ||
                  null,
            complainant_phone: isAnonymous ? null : formData.complainant_phone,
            complainant_email: isAnonymous ? null : formData.complainant_email,
            complainant_title: isAnonymous ? null : formData.complainant_title,
            complainant_first_name: isAnonymous
                ? null
                : formData.complainant_first_name,
            complainant_surname: isAnonymous
                ? null
                : formData.complainant_surname,
            complainant_address: isAnonymous
                ? null
                : formData.complainant_address,
            complainant_postcode: isAnonymous
                ? null
                : formData.complainant_postcode,
            complainant_mobile_phone: isAnonymous
                ? null
                : formData.complainant_mobile_phone,
            complainant_acknowledged: formData.complainant_acknowledged === '1',
            complainant_signature_name: formData.complainant_signature_name || null,
            preferred_contact_method: isAnonymous
                ? null
                : formData.preferred_contact_method,
            // No latitude/longitude columns exist on `grievances` yet — packed
            // into `metadata` for now. Confirm with backend whether this JSON
            // shape is what the controller expects, or add real columns.
            metadata:
                formData.latitude || formData.longitude
                    ? {
                          latitude: formData.latitude || null,
                          longitude: formData.longitude || null,
                      }
                    : null,
            latitude: undefined,
            longitude: undefined,
            ...(isEdit ? { _method: 'put' } : {}),
        }));

        post(url, { preserveScroll: true, forceFormData: true });
    };

    const categoryOptions = categories.map((c) => ({
        value: String(c.id),
        label: c.is_sensitive ? `${c.name_en} (Sensitive)` : c.name_en,
    }));
    const channelOptions = channels.map((c) => ({
        value: String(c.id),
        label: c.name,
    }));
    const districtOptions = districts.map((d) => ({
        value: String(d.id),
        label: d.name,
    }));
    const divisionOptions = divisions.map((d) => ({
        value: String(d.id),
        label: d.name,
    }));
    // Sections cascade from the selected division
    const sectionOptions = sections
        .filter(
            (s) =>
                !data.division_id || s.division_id === Number(data.division_id),
        )
        .map((s) => ({ value: String(s.id), label: s.name }));
    const investigatorOptions = officers
        .filter(
            (officer) =>
                (!data.division_id ||
                    officer.division_id === null ||
                    officer.division_id === Number(data.division_id)) &&
                (!data.section_id ||
                    officer.section_id === null ||
                    officer.section_id === Number(data.section_id)),
        )
        .map((officer) => ({
            value: String(officer.id),
            label: officer.name,
        }));

    const handleCategoryChange = (value: string) => {
        setData('grievance_category_id', value);

        // Auto-suggest the category's default division, but only if the
        // officer hasn't already picked one themselves.
        if (!data.division_id) {
            const category = categories.find((c) => String(c.id) === value);

            if (category?.division_id) {
                setData('division_id', String(category.division_id));
            }
        }
    };

    /** Auto-capture coordinates from the browser's Geolocation API. */
    const captureLocation = () => {
        if (!('geolocation' in navigator)) {
            setLocError(t('Geolocation is not supported by your browser.'));

            return;
        }

        setLocating(true);
        setLocError(null);

        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setData('latitude', pos.coords.latitude.toFixed(6));
                setData('longitude', pos.coords.longitude.toFixed(6));
                setLocating(false);
            },
            (err) => {
                const msg =
                    err.code === err.PERMISSION_DENIED
                        ? t(
                              'Location permission denied. Please enable it in your browser settings.',
                          )
                        : err.code === err.TIMEOUT
                          ? t('Location request timed out. Please try again.')
                          : t('Unable to retrieve location. Please try again.');
                setLocError(msg);
                setLocating(false);
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
        );
    };

    if (isEdit && grievance) {
        const canSubmitWorkflow = canOperateWorkflow && !!workflowStep;
        const isInitialAcknowledgement =
            workflowStep?.action_type === 'acknowledge' ||
            (grievance.status === 'assigned_officer' &&
                workflowStep?.action_type === 'prepare_resolution');
        const decisionLabel =
            (
                {
                    final_approval: t('Approve and resolve'),
                    informal_resolution: t('Resolve informally'),
                    decision_approval: t('Approve decision'),
                    closure: t('Notify and record outcome'),
                    escalation: t('Record escalation and refer'),
                    monitoring: t('Complete monitoring report'),
                } as Record<string, string>
            )[workflowStep?.action_type ?? ''] ??
            t('Forward to next workflow step');

        return (
            <FormLayout
                title={t('Review grievance')}
                description={t(
                    'Case :ref · original intake details are read-only.',
                    {
                        ref: referenceNo,
                    },
                )}
                breadcrumbs={[
                    {
                        label: t('Grievances'),
                        icon: FileWarning,
                        href: route('grievances.index'),
                    },
                    { label: t('Review grievance') },
                ]}
                onSubmit={(event) => event.preventDefault()}
                hideFooter
                contentClassName="grid-cols-1 lg:grid-cols-2"
            >
                <section className="col-span-full space-y-5 rounded-lg border bg-muted/20 p-4 sm:p-6">
                    <div className="flex flex-wrap items-center gap-3 border-b pb-4">
                        <div className="min-w-0 flex-1">
                            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                {t('Grievance reference')}
                            </p>
                            <h2 className="font-mono text-lg font-semibold">
                                {referenceNo}
                            </h2>
                        </div>
                        <Badge variant={statusVariant(grievance.status)}>
                            {statusLabel(grievance.status)}
                        </Badge>
                        <Badge variant="outline">
                            {t(
                                workflowStep?.name ??
                                    'Workflow step unavailable',
                            )}
                        </Badge>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {grievance.category?.name_en && (
                            <Badge variant="secondary">
                                {t('Category')}: {grievance.category.name_en}
                            </Badge>
                        )}
                        {grievance.division?.name && (
                            <Badge variant="outline">
                                {t('Division')}: {grievance.division.name}
                            </Badge>
                        )}
                        {grievance.section?.name && (
                            <Badge variant="outline">
                                {t('Section')}: {grievance.section.name}
                            </Badge>
                        )}
                        <Badge
                            variant={
                                grievance.priority === 'high'
                                    ? 'destructive'
                                    : 'secondary'
                            }
                        >
                            {t('Priority')}: {t(grievance.priority || 'normal')}
                        </Badge>
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">
                        <section className="space-y-3 rounded-md border bg-background p-4">
                            <h3 className="font-semibold">
                                {t('Original grievance')}
                            </h3>
                            <dl className="grid grid-cols-1 gap-x-4 gap-y-3 text-sm sm:grid-cols-2">
                                <div>
                                    <dt className="text-muted-foreground">
                                        {t('Complainant')}
                                    </dt>
                                    <dd>
                                        {grievance.is_anonymous
                                            ? t('Anonymous')
                                            : grievance.complainant_name || '—'}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-muted-foreground">
                                        {t('Phone')}
                                    </dt>
                                    <dd>
                                        {grievance.complainant_phone || '—'}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-muted-foreground">
                                        {t('Email')}
                                    </dt>
                                    <dd className="break-words">
                                        {grievance.complainant_email || '—'}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-muted-foreground">
                                        {t('Postal address')}
                                    </dt>
                                    <dd>
                                        {grievance.complainant_address || '—'}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-muted-foreground">
                                        {t('Postcode')}
                                    </dt>
                                    <dd>
                                        {grievance.complainant_postcode || '—'}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-muted-foreground">
                                        {t('Preferred contact')}
                                    </dt>
                                    <dd>
                                        {grievance.preferred_contact_method ||
                                            '—'}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-muted-foreground">
                                        {t('Incident date')}
                                    </dt>
                                    <dd>{grievance.incident_date || '—'}</dd>
                                </div>
                                <div>
                                    <dt className="text-muted-foreground">
                                        {t('Channel')}
                                    </dt>
                                    <dd>{grievance.channel?.name || '—'}</dd>
                                </div>
                                <div>
                                    <dt className="text-muted-foreground">
                                        {t('District')}
                                    </dt>
                                    <dd>{grievance.district?.name || '—'}</dd>
                                </div>
                                <div>
                                    <dt className="text-muted-foreground">
                                        {t('Address')}
                                    </dt>
                                    <dd>
                                        {grievance.location_description || '—'}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-muted-foreground">
                                        {t('Latitude')}
                                    </dt>
                                    <dd>{grievance.latitude ?? '—'}</dd>
                                </div>
                                <div>
                                    <dt className="text-muted-foreground">
                                        {t('Longitude')}
                                    </dt>
                                    <dd>{grievance.longitude ?? '—'}</dd>
                                </div>
                                <div>
                                    <dt className="text-muted-foreground">
                                        {t('Received')}
                                    </dt>
                                    <dd>
                                        {new Date(
                                            grievance.created_at,
                                        ).toLocaleString()}
                                    </dd>
                                </div>
                            </dl>
                        </section>
                        <section className="space-y-3 rounded-md border bg-background p-4">
                            <h3 className="font-semibold">
                                {t('Original description')}
                            </h3>
                            <p className="max-h-72 overflow-y-auto text-sm leading-relaxed whitespace-pre-wrap">
                                {grievance.description}
                            </p>
                        </section>
                    </div>
                    <section className="space-y-3 rounded-md border bg-background p-4">
                        <h3 className="font-semibold">
                            {t('Appendix 3 intake details')}
                        </h3>
                        <dl className="grid gap-x-4 gap-y-3 text-sm sm:grid-cols-2">
                            <div>
                                <dt className="text-muted-foreground">
                                    {t('Informal resolution attempted')}
                                </dt>
                                <dd>
                                    {grievance.informal_resolution_attempted ==
                                    null
                                        ? '—'
                                        : grievance.informal_resolution_attempted
                                          ? t('Yes')
                                          : t('No')}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-muted-foreground">
                                    {t('Informal resolution details')}
                                </dt>
                                <dd className="whitespace-pre-wrap">
                                    {grievance.informal_resolution_details ||
                                        '—'}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-muted-foreground">
                                    {t('Previous grievance details')}
                                </dt>
                                <dd className="whitespace-pre-wrap">
                                    {grievance.previous_grievance_details ||
                                        '—'}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-muted-foreground">
                                    {t('Lodged with another agency')}
                                </dt>
                                <dd>
                                    {grievance.lodged_with_other_agency == null
                                        ? '—'
                                        : grievance.lodged_with_other_agency
                                          ? t('Yes')
                                          : t('No')}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-muted-foreground">
                                    {t('Other agency')}
                                </dt>
                                <dd>{grievance.other_agency_name || '—'}</dd>
                            </div>
                            <div>
                                <dt className="text-muted-foreground">
                                    {t('People involved')}
                                </dt>
                                <dd className="whitespace-pre-wrap">
                                    {grievance.people_involved || '—'}
                                </dd>
                            </div>
                            <div className="sm:col-span-2">
                                <dt className="text-muted-foreground">
                                    {t('Requested resolution')}
                                </dt>
                                <dd className="whitespace-pre-wrap">
                                    {grievance.requested_resolution || '—'}
                                </dd>
                            </div>
                        </dl>
                    </section>

                    <div className="space-y-3">
                        <h3 className="font-semibold">
                            {t('Original documents and evidence')}
                        </h3>
                        {(grievance.attachments ?? []).length === 0 ? (
                            <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
                                {t('No original documents were attached.')}
                            </p>
                        ) : (
                            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                {grievance.attachments.map((attachment) => (
                                    <article
                                        key={attachment.id}
                                        className="overflow-hidden rounded-md border bg-background"
                                    >
                                        <div className="flex items-center justify-between gap-3 p-3">
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-medium">
                                                    {attachment.file_name}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {attachment.mime_type} ·{' '}
                                                    {(
                                                        attachment.size /
                                                        1024 /
                                                        1024
                                                    ).toFixed(2)}{' '}
                                                    MB
                                                </p>
                                            </div>
                                            <a
                                                href={attachment.url}
                                                download={attachment.file_name}
                                                className="inline-flex shrink-0 items-center gap-1 text-sm text-primary hover:underline"
                                            >
                                                <Download className="size-4" />
                                                {t('Download')}
                                            </a>
                                        </div>
                                        {attachment.mime_type.startsWith(
                                            'image/',
                                        ) && (
                                            <a
                                                href={attachment.url}
                                                target="_blank"
                                                rel="noreferrer"
                                            >
                                                <img
                                                    src={attachment.url}
                                                    alt={attachment.file_name}
                                                    className="h-40 w-full bg-muted object-contain"
                                                />
                                            </a>
                                        )}
                                        {attachment.mime_type ===
                                            'application/pdf' && (
                                            <iframe
                                                title={attachment.file_name}
                                                src={attachment.url}
                                                className="h-44 w-full border-t"
                                            />
                                        )}
                                        {attachment.mime_type.startsWith(
                                            'audio/',
                                        ) && (
                                            <audio
                                                controls
                                                preload="metadata"
                                                src={attachment.url}
                                                className="w-full px-3 pb-3"
                                            />
                                        )}
                                        {attachment.mime_type.startsWith(
                                            'video/',
                                        ) && (
                                            <video
                                                controls
                                                preload="metadata"
                                                src={attachment.url}
                                                className="h-40 w-full bg-black object-contain"
                                            />
                                        )}
                                    </article>
                                ))}
                            </div>
                        )}
                    </div>
                </section>

                {workflowActions.length > 0 && (
                    <section className="col-span-full space-y-3 rounded-lg border p-4 sm:p-6">
                        <div>
                            <h3 className="font-semibold">
                                {t('Workflow history and staff documents')}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                                {t(
                                    'Documents uploaded at previous workflow levels remain available to authorized officers.',
                                )}
                            </p>
                        </div>
                        {workflowActions.map((action) => (
                            <article
                                key={action.id}
                                className="space-y-3 border-t pt-3 text-sm"
                            >
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-medium">
                                        {action.actor ?? t('Staff')}
                                    </span>
                                    <Badge variant="outline">
                                        {t(action.decision)}
                                    </Badge>
                                    <span className="text-muted-foreground">
                                        {action.from_step}
                                        {action.to_step &&
                                        action.to_step !== action.from_step
                                            ? ` → ${action.to_step}`
                                            : ''}
                                    </span>
                                    <time className="ml-auto text-xs text-muted-foreground">
                                        {new Date(
                                            action.created_at,
                                        ).toLocaleString()}
                                    </time>
                                </div>
                                {action.reason && (
                                    <p className="rounded-md bg-muted/40 p-3 whitespace-pre-wrap text-muted-foreground">
                                        {action.reason}
                                    </p>
                                )}
                                {action.data &&
                                    Object.keys(action.data).length > 0 && (
                                        <dl className="grid gap-2 rounded-md bg-muted/20 p-3 sm:grid-cols-2">
                                            {Object.entries(action.data).map(
                                                ([key, value]) => (
                                                    <div key={key}>
                                                        <dt className="text-xs font-medium text-muted-foreground">
                                                            {t(
                                                                key.replaceAll(
                                                                    '_',
                                                                    ' ',
                                                                ),
                                                            )}
                                                        </dt>
                                                        <dd className="text-sm whitespace-pre-wrap">
                                                            {String(value)}
                                                        </dd>
                                                    </div>
                                                ),
                                            )}
                                        </dl>
                                    )}
                                {action.documents.length > 0 && (
                                    <div className="grid gap-3 sm:grid-cols-2">
                                        {action.documents.map((document) => (
                                            <article
                                                key={document.id}
                                                className="overflow-hidden rounded-md border"
                                            >
                                                <div className="flex items-center justify-between gap-3 p-3">
                                                    <div className="min-w-0">
                                                        <span className="block truncate font-medium">
                                                            {
                                                                document.original_name
                                                            }
                                                        </span>
                                                        {document.document_type ===
                                                            'signed_appendix_three' && (
                                                            <span className="text-xs text-muted-foreground">
                                                                {t(
                                                                    'Signed Appendix 3 acknowledgement',
                                                                )}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <a
                                                        href={
                                                            document.download_url
                                                        }
                                                        className="inline-flex shrink-0 items-center gap-1 text-primary hover:underline"
                                                    >
                                                        <Download className="size-4" />
                                                        {t('Download')}
                                                    </a>
                                                </div>
                                                {document.mime_type.startsWith(
                                                    'image/',
                                                ) && (
                                                    <a
                                                        href={
                                                            document.download_url
                                                        }
                                                        target="_blank"
                                                        rel="noreferrer"
                                                    >
                                                        <img
                                                            src={
                                                                document.download_url
                                                            }
                                                            alt={
                                                                document.original_name
                                                            }
                                                            className="max-h-64 w-full bg-muted object-contain"
                                                        />
                                                    </a>
                                                )}
                                                {document.mime_type ===
                                                    'application/pdf' && (
                                                    <iframe
                                                        title={
                                                            document.original_name
                                                        }
                                                        src={
                                                            document.download_url
                                                        }
                                                        className="h-64 w-full border-t"
                                                    />
                                                )}
                                            </article>
                                        ))}
                                    </div>
                                )}
                            </article>
                        ))}
                    </section>
                )}

                <section className="col-span-full space-y-4 rounded-lg border p-4 sm:p-6">
                    <div>
                        <h3 className="font-semibold">
                            {t('Your workflow response')}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                            {workflowStep?.description ??
                                t(
                                    'Choose what should happen next and add any supporting remarks or documents.',
                                )}
                        </p>
                    </div>
                    {page.props.errors?.workflow && (
                        <p role="alert" className="text-sm text-destructive">
                            {page.props.errors.workflow}
                        </p>
                    )}
                    {canSubmitWorkflow ? (
                        <>
                            <div className="space-y-1.5">
                                <label
                                    htmlFor="workflow_decision"
                                    className="text-sm font-medium"
                                >
                                    {t('Next action')}
                                </label>
                                <select
                                    id="workflow_decision"
                                    value={data.workflow_decision}
                                    onChange={(event) =>
                                        setData(
                                            'workflow_decision',
                                            event.target
                                                .value as FormValues['workflow_decision'],
                                        )
                                    }
                                    className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                                >
                                    {isInitialAcknowledgement && (
                                        <option value="acknowledge">
                                            {t(
                                                'Acknowledge receipt and start investigation',
                                            )}
                                        </option>
                                    )}
                                    {!isInitialAcknowledgement && (
                                        <option value="approve">
                                            {decisionLabel}
                                        </option>
                                    )}
                                    <option value="record_finding">
                                        {t('Save dated finding and remain at this level')}
                                    </option>
                                    <option value="reject">
                                        {workflowStep?.action_type ===
                                        'informal_resolution'
                                            ? t(
                                                  'Not resolved informally — proceed to formal submission',
                                              )
                                            : workflowStep?.action_type ===
                                                'decision_approval'
                                              ? t(
                                                    'Decision not accepted — escalate',
                                                )
                                              : workflowStep?.action_type ===
                                                  'closure'
                                                ? t(
                                                      'Outcome not accepted — return to investigation',
                                                  )
                                                : t(
                                                      'Reject or return for changes',
                                                  )}
                                    </option>
                                </select>
                            </div>
                            {data.workflow_decision === 'record_finding' && (
                                    <section className="col-span-full grid gap-4 rounded-md border p-4 sm:grid-cols-2">
                                        <h4 className="col-span-full font-medium">
                                            {t('Dated finding or action taken')}
                                        </h4>
                                        <TextField
                                            id="finding_date"
                                            type="date"
                                            label={t('Finding date')}
                                            value={data.workflow_data.finding_date}
                                            onChange={(value) => setWorkflowValue('finding_date', value)}
                                        />
                                        {errors['workflow_data.finding_date'] && (
                                            <p role="alert" className="text-sm text-destructive">
                                                {errors['workflow_data.finding_date']}
                                            </p>
                                        )}
                                        <div className="col-span-full space-y-2">
                                            <label className="text-sm font-medium" htmlFor="finding">
                                                {t('Finding and notes')}
                                            </label>
                                            <textarea
                                                id="finding"
                                                rows={5}
                                                value={data.workflow_data.finding}
                                                onChange={(event) => setWorkflowValue('finding', event.target.value)}
                                                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                                            />
                                            {errors['workflow_data.finding'] && (
                                                <p role="alert" className="text-sm text-destructive">
                                                    {errors['workflow_data.finding']}
                                                </p>
                                            )}
                                        </div>
                                    </section>
                                )}
                            <div className="col-span-full space-y-2">
                                <label
                                    className="text-sm font-medium"
                                    htmlFor="remarks"
                                >
                                    {t('Remarks')}
                                    {data.workflow_decision === 'reject' && (
                                        <span className="ml-1 text-destructive">
                                            *
                                        </span>
                                    )}
                                </label>
                                <textarea
                                    id="remarks"
                                    rows={5}
                                    maxLength={5000}
                                    required={
                                        data.workflow_decision === 'reject'
                                    }
                                    value={data.remarks}
                                    onChange={(event) =>
                                        setData('remarks', event.target.value)
                                    }
                                    placeholder={
                                        data.workflow_decision === 'reject'
                                            ? t(
                                                  'Explain why this grievance is being rejected or returned.',
                                              )
                                            : t(
                                                  'Add your review, handover, or investigation remarks.',
                                              )
                                    }
                                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                                />
                                {errors.remarks && (
                                    <p
                                        role="alert"
                                        className="text-sm text-destructive"
                                    >
                                        {errors.remarks}
                                    </p>
                                )}
                            </div>
                            {workflowStep?.action_type ===
                                'allocate_division' && (
                                <Select2Field
                                    id="division_id"
                                    required
                                    label={t('Forward to division')}
                                    value={data.division_id}
                                    onChange={(value) =>
                                        setData('division_id', value)
                                    }
                                    options={divisionOptions}
                                    placeholder={t('Select a division')}
                                    error={errors.division_id}
                                />
                            )}
                            {workflowStep?.action_type ===
                                'informal_resolution' &&
                                data.workflow_decision === 'approve' && (
                                    <div className="col-span-full space-y-2">
                                        <label
                                            className="text-sm font-medium"
                                            htmlFor="informal_outcome"
                                        >
                                            {t(
                                                'Informal resolution and satisfaction',
                                            )}
                                        </label>
                                        <textarea
                                            id="informal_outcome"
                                            required
                                            rows={3}
                                            value={
                                                data.workflow_data
                                                    .informal_outcome
                                            }
                                            onChange={(event) =>
                                                setData('workflow_data', {
                                                    ...data.workflow_data,
                                                    informal_outcome:
                                                        event.target.value,
                                                })
                                            }
                                            className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                                        />
                                    </div>
                                )}
                            {workflowStep?.action_type === 'review' &&
                                workflowStep.role_name === 'Helpdesk Officer' &&
                                data.workflow_decision === 'approve' && (
                                    <section className="col-span-full grid gap-4 rounded-md border p-4 sm:grid-cols-2">
                                        <h4 className="col-span-full font-medium">
                                            {t(
                                                'Formal grievance registration — Appendix 4',
                                            )}
                                        </h4>
                                        <TextField
                                            id="case_received_at"
                                            label={t('Date received')}
                                            type="date"
                                            value={
                                                data.workflow_data
                                                    .case_received_at
                                            }
                                            onChange={(value) =>
                                                setWorkflowValue(
                                                    'case_received_at',
                                                    value,
                                                )
                                            }
                                        />
                                        <div className="space-y-2">
                                            <label
                                                className="text-sm font-medium"
                                                htmlFor="lodged_via"
                                            >
                                                {t('Grievance lodged')}
                                            </label>
                                            <select
                                                id="lodged_via"
                                                value={
                                                    data.workflow_data
                                                        .lodged_via
                                                }
                                                onChange={(event) =>
                                                    setWorkflowValue(
                                                        'lodged_via',
                                                        event.target.value,
                                                    )
                                                }
                                                className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                                            >
                                                <option value="">
                                                    {t('Select')}
                                                </option>
                                                <option value="in_person">
                                                    {t('In person')}
                                                </option>
                                                <option value="in_writing">
                                                    {t('In writing')}
                                                </option>
                                                <option value="verbally">
                                                    {t('Verbally')}
                                                </option>
                                            </select>
                                        </div>
                                        <div className="space-y-2">
                                            <label
                                                className="text-sm font-medium"
                                                htmlFor="registered_on_register"
                                            >
                                                {t(
                                                    'Has the grievance been registered?',
                                                )}
                                            </label>
                                            <select
                                                id="registered_on_register"
                                                value={
                                                    data.workflow_data
                                                        .registered_on_register
                                                }
                                                onChange={(event) =>
                                                    setWorkflowValue(
                                                        'registered_on_register',
                                                        event.target.value,
                                                    )
                                                }
                                                className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                                            >
                                                <option value="">
                                                    {t('Select')}
                                                </option>
                                                <option value="1">
                                                    {t('Yes')}
                                                </option>
                                                <option value="0">
                                                    {t('No')}
                                                </option>
                                            </select>
                                        </div>
                                        {data.workflow_data
                                            .registered_on_register === '0' && (
                                            <TextField
                                                id="registration_not_done_reason"
                                                label={t('If no, why not?')}
                                                value={
                                                    data.workflow_data
                                                        .registration_not_done_reason
                                                }
                                                onChange={(value) =>
                                                    setWorkflowValue(
                                                        'registration_not_done_reason',
                                                        value,
                                                    )
                                                }
                                            />
                                        )}
                                        <div className="space-y-2">
                                            <label
                                                className="text-sm font-medium"
                                                htmlFor="grievance_type"
                                            >
                                                {t('Type of grievance')}
                                            </label>
                                            <select
                                                id="grievance_type"
                                                value={
                                                    data.workflow_data
                                                        .grievance_type
                                                }
                                                onChange={(event) =>
                                                    setWorkflowValue(
                                                        'grievance_type',
                                                        event.target.value,
                                                    )
                                                }
                                                className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                                            >
                                                <option value="">
                                                    {t('Select')}
                                                </option>
                                                <option value="service_delivery">
                                                    {t('Service delivery')}
                                                </option>
                                                <option value="staff_conduct">
                                                    {t('Staff conduct')}
                                                </option>
                                            </select>
                                        </div>
                                        <div className="space-y-2">
                                            <label
                                                className="text-sm font-medium"
                                                htmlFor="nature_of_grievance"
                                            >
                                                {t('Nature of grievance')}
                                            </label>
                                            <select
                                                id="nature_of_grievance"
                                                value={
                                                    data.workflow_data
                                                        .nature_of_grievance
                                                }
                                                onChange={(event) =>
                                                    setWorkflowValue(
                                                        'nature_of_grievance',
                                                        event.target.value,
                                                    )
                                                }
                                                className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                                            >
                                                <option value="">
                                                    {t('Select')}
                                                </option>
                                                <option value="administrative_decision">
                                                    {t(
                                                        'Administrative decision',
                                                    )}
                                                </option>
                                                <option value="policy_procedure_practice">
                                                    {t(
                                                        'Policy, procedure or practice',
                                                    )}
                                                </option>
                                                <option value="other">
                                                    {t('Other')}
                                                </option>
                                            </select>
                                        </div>
                                        {data.workflow_data
                                            .nature_of_grievance ===
                                            'other' && (
                                            <TextField
                                                id="nature_other"
                                                label={t('Specify nature')}
                                                value={
                                                    data.workflow_data
                                                        .nature_other
                                                }
                                                onChange={(value) =>
                                                    setWorkflowValue(
                                                        'nature_other',
                                                        value,
                                                    )
                                                }
                                            />
                                        )}
                                        <TextField
                                            id="relevant_manager"
                                            label={t('Relevant manager')}
                                            value={
                                                data.workflow_data
                                                    .relevant_manager
                                            }
                                            onChange={(value) =>
                                                setWorkflowValue(
                                                    'relevant_manager',
                                                    value,
                                                )
                                            }
                                        />
                                        <div className="space-y-2">
                                            <label
                                                className="text-sm font-medium"
                                                htmlFor="complainant_acknowledged"
                                            >
                                                {t(
                                                    'Complainant reviewed the statement of truth?',
                                                )}
                                            </label>
                                            <select
                                                id="complainant_acknowledged"
                                                value={
                                                    data.workflow_data
                                                        .complainant_acknowledged
                                                }
                                                onChange={(event) =>
                                                    setWorkflowValue(
                                                        'complainant_acknowledged',
                                                        event.target.value,
                                                    )
                                                }
                                                className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                                            >
                                                <option value="">
                                                    {t('Select')}
                                                </option>
                                                <option value="1">
                                                    {t('Yes')}
                                                </option>
                                                <option value="0">
                                                    {t('No')}
                                                </option>
                                            </select>
                                            {errors[
                                                'workflow_data.complainant_acknowledged'
                                            ] && (
                                                <p
                                                    role="alert"
                                                    className="text-sm text-destructive"
                                                >
                                                    {
                                                        errors[
                                                            'workflow_data.complainant_acknowledged'
                                                        ]
                                                    }
                                                </p>
                                            )}
                                        </div>
                                        <div className="space-y-2">
                                            <label
                                                className="text-sm font-medium"
                                                htmlFor="signature_available"
                                            >
                                                {t(
                                                    'Is a complainant signature available?',
                                                )}
                                            </label>
                                            <select
                                                id="signature_available"
                                                value={
                                                    data.workflow_data
                                                        .signature_available
                                                }
                                                onChange={(event) =>
                                                    setWorkflowValue(
                                                        'signature_available',
                                                        event.target.value,
                                                    )
                                                }
                                                className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                                            >
                                                <option value="">
                                                    {t('Select')}
                                                </option>
                                                <option value="1">
                                                    {t('Yes')}
                                                </option>
                                                <option value="0">
                                                    {t('No')}
                                                </option>
                                            </select>
                                            {errors[
                                                'workflow_data.signature_available'
                                            ] && (
                                                <p
                                                    role="alert"
                                                    className="text-sm text-destructive"
                                                >
                                                    {
                                                        errors[
                                                            'workflow_data.signature_available'
                                                        ]
                                                    }
                                                </p>
                                            )}
                                        </div>
                                        {data.workflow_data
                                            .signature_available === '1' ? (
                                            <>
                                                <TextField
                                                    id="complainant_signature_date"
                                                    label={t('Signature date')}
                                                    type="date"
                                                    value={
                                                        data.workflow_data
                                                            .complainant_signature_date
                                                    }
                                                    onChange={(value) =>
                                                        setWorkflowValue(
                                                            'complainant_signature_date',
                                                            value,
                                                        )
                                                    }
                                                />
                                                <div className="space-y-2">
                                                    <label
                                                        className="text-sm font-medium"
                                                        htmlFor="acknowledgement_document"
                                                    >
                                                        {t(
                                                            'Upload signed Appendix 3 form',
                                                        )}
                                                    </label>
                                                    <input
                                                        id="acknowledgement_document"
                                                        type="file"
                                                        accept=".pdf,.jpg,.jpeg,.png,.webp"
                                                        onChange={(event) =>
                                                            setData(
                                                                'acknowledgement_document',
                                                                event.target
                                                                    .files?.[0] ??
                                                                    null,
                                                            )
                                                        }
                                                        className="block w-full rounded-md border bg-background p-2 text-sm"
                                                    />
                                                    <p className="text-xs text-muted-foreground">
                                                        {t(
                                                            'Private PDF or image, up to 20 MB. Required before forwarding the formal grievance.',
                                                        )}
                                                    </p>
                                                    {errors.acknowledgement_document && (
                                                        <p
                                                            role="alert"
                                                            className="text-sm text-destructive"
                                                        >
                                                            {
                                                                errors.acknowledgement_document
                                                            }
                                                        </p>
                                                    )}
                                                </div>
                                            </>
                                        ) : data.workflow_data
                                              .signature_available === '0' ? (
                                            <TextField
                                                id="signature_unavailable_reason"
                                                label={t(
                                                    'Why is a signature unavailable?',
                                                )}
                                                value={
                                                    data.workflow_data
                                                        .signature_unavailable_reason
                                                }
                                                onChange={(value) =>
                                                    setWorkflowValue(
                                                        'signature_unavailable_reason',
                                                        value,
                                                    )
                                                }
                                                error={
                                                    errors[
                                                        'workflow_data.signature_unavailable_reason'
                                                    ]
                                                }
                                            />
                                        ) : null}
                                    </section>
                                )}
                            {workflowStep?.action_type ===
                                'screen_allocate' && (
                                <>
                                    <Select2Field
                                        id="division_id"
                                        required
                                        label={t('Allocate to division')}
                                        value={data.division_id}
                                        onChange={(value) =>
                                            setData((current) => ({
                                                ...current,
                                                division_id: value,
                                                section_id: '',
                                                officer_id: '',
                                            }))
                                        }
                                        options={divisionOptions}
                                        placeholder={t('Select a division')}
                                        error={errors.division_id}
                                    />
                                    <Select2Field
                                        id="section_id"
                                        required
                                        label={t('Allocate to section')}
                                        value={data.section_id}
                                        onChange={(value) =>
                                            setData((current) => ({
                                                ...current,
                                                section_id: value,
                                                officer_id: '',
                                            }))
                                        }
                                        options={sectionOptions}
                                        placeholder={t('Select a section')}
                                        error={errors.section_id}
                                    />
                                    <Select2Field
                                        id="officer_id"
                                        required
                                        label={t('Assign investigator')}
                                        value={data.officer_id}
                                        onChange={(value) =>
                                            setData('officer_id', value)
                                        }
                                        options={investigatorOptions}
                                        placeholder={t(
                                            'Select an investigator',
                                        )}
                                        error={errors.officer_id}
                                    />
                                    {investigatorOptions.length === 0 && (
                                        <p
                                            role="alert"
                                            className="text-sm text-destructive"
                                        >
                                            {t(
                                                'No active Investigator is available for the selected division and section. Ask an administrator to assign an Investigator to this area.',
                                            )}
                                        </p>
                                    )}
                                    <section className="col-span-full grid gap-4 rounded-md border p-4 sm:grid-cols-2">
                                        <h4 className="col-span-full font-medium">
                                            {t(
                                                'Grievance allocation — Appendix 4',
                                            )}
                                        </h4>
                                        <div className="space-y-2">
                                            <label
                                                className="text-sm font-medium"
                                                htmlFor="is_appropriate_division_section"
                                            >
                                                {t(
                                                    'Handled by the appropriate division/section?',
                                                )}
                                            </label>
                                            <select
                                                id="is_appropriate_division_section"
                                                value={
                                                    data.workflow_data
                                                        .is_appropriate_division_section
                                                }
                                                onChange={(event) =>
                                                    setWorkflowValue(
                                                        'is_appropriate_division_section',
                                                        event.target.value,
                                                    )
                                                }
                                                className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                                            >
                                                <option value="">
                                                    {t('Select')}
                                                </option>
                                                <option value="1">
                                                    {t('Yes')}
                                                </option>
                                                <option value="0">
                                                    {t('No')}
                                                </option>
                                            </select>
                                        </div>
                                        {data.workflow_data
                                            .is_appropriate_division_section ===
                                            '0' && (
                                            <>
                                                <div className="space-y-2">
                                                    <label
                                                        className="text-sm font-medium"
                                                        htmlFor="referred_to_appropriate_section"
                                                    >
                                                        {t(
                                                            'Referred to the appropriate section/region?',
                                                        )}
                                                    </label>
                                                    <select
                                                        id="referred_to_appropriate_section"
                                                        value={
                                                            data.workflow_data
                                                                .referred_to_appropriate_section
                                                        }
                                                        onChange={(event) =>
                                                            setWorkflowValue(
                                                                'referred_to_appropriate_section',
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                        className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                                                    >
                                                        <option value="">
                                                            {t('Select')}
                                                        </option>
                                                        <option value="1">
                                                            {t('Yes')}
                                                        </option>
                                                        <option value="0">
                                                            {t('No')}
                                                        </option>
                                                    </select>
                                                </div>
                                                {data.workflow_data
                                                    .referred_to_appropriate_section ===
                                                '1' ? (
                                                    <TextField
                                                        id="section_referral_date"
                                                        label={t(
                                                            'Referral date',
                                                        )}
                                                        type="date"
                                                        value={
                                                            data.workflow_data
                                                                .section_referral_date
                                                        }
                                                        onChange={(value) =>
                                                            setWorkflowValue(
                                                                'section_referral_date',
                                                                value,
                                                            )
                                                        }
                                                    />
                                                ) : (
                                                    <TextField
                                                        id="section_referral_reason"
                                                        label={t(
                                                            'If not referred, why not?',
                                                        )}
                                                        value={
                                                            data.workflow_data
                                                                .section_referral_reason
                                                        }
                                                        onChange={(value) =>
                                                            setWorkflowValue(
                                                                'section_referral_reason',
                                                                value,
                                                            )
                                                        }
                                                    />
                                                )}
                                            </>
                                        )}
                                        <TextField
                                            id="allocation_notes"
                                            label={t('Allocation notes')}
                                            value={
                                                data.workflow_data
                                                    .allocation_notes
                                            }
                                            onChange={(value) =>
                                                setWorkflowValue(
                                                    'allocation_notes',
                                                    value,
                                                )
                                            }
                                        />
                                    </section>
                                    <div className="space-y-2">
                                        <label
                                            className="text-sm font-medium"
                                            htmlFor="screen_severity"
                                        >
                                            {t('Severity')}
                                        </label>
                                        <select
                                            id="screen_severity"
                                            value={data.workflow_data.severity}
                                            onChange={(event) =>
                                                setData('workflow_data', {
                                                    ...data.workflow_data,
                                                    severity:
                                                        event.target.value,
                                                })
                                            }
                                            className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                                        >
                                            <option value="">
                                                {t('Select severity')}
                                            </option>
                                            <option value="high">
                                                {t('High')}
                                            </option>
                                            <option value="medium">
                                                {t('Medium')}
                                            </option>
                                            <option value="low">
                                                {t('Low')}
                                            </option>
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label
                                            className="text-sm font-medium"
                                            htmlFor="repeat_case"
                                        >
                                            {t('Repeat grievance?')}
                                        </label>
                                        <select
                                            id="repeat_case"
                                            value={
                                                data.workflow_data.repeat_case
                                            }
                                            onChange={(event) =>
                                                setData('workflow_data', {
                                                    ...data.workflow_data,
                                                    repeat_case:
                                                        event.target.value,
                                                })
                                            }
                                            className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                                        >
                                            <option value="">
                                                {t('Select')}
                                            </option>
                                            <option value="1">
                                                {t('Yes')}
                                            </option>
                                            <option value="0">{t('No')}</option>
                                        </select>
                                    </div>
                                    <div className="col-span-full space-y-2">
                                        <label
                                            className="text-sm font-medium"
                                            htmlFor="requested_remedy"
                                        >
                                            {t('Requested remedy')}
                                        </label>
                                        <textarea
                                            id="requested_remedy"
                                            rows={3}
                                            value={
                                                data.workflow_data
                                                    .requested_remedy
                                            }
                                            onChange={(event) =>
                                                setData('workflow_data', {
                                                    ...data.workflow_data,
                                                    requested_remedy:
                                                        event.target.value,
                                                })
                                            }
                                            className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                                        />
                                    </div>
                                </>
                            )}
                            {workflowStep?.action_type === 'acknowledge' &&
                                ['approve', 'acknowledge'].includes(
                                    data.workflow_decision,
                                ) && (
                                    <section className="col-span-full grid gap-4 rounded-md border p-4 sm:grid-cols-2">
                                        <h4 className="col-span-full font-medium">
                                            {t(
                                                'Acknowledgement and timeframe — Appendix 4',
                                            )}
                                        </h4>
                                        <TextField
                                            id="acknowledgement_date"
                                            label={t('Acknowledgement date')}
                                            type="date"
                                            value={
                                                data.workflow_data
                                                    .acknowledgement_date
                                            }
                                            onChange={(value) =>
                                                setWorkflowValue(
                                                    'acknowledgement_date',
                                                    value,
                                                )
                                            }
                                        />
                                        <div className="space-y-2">
                                            <label
                                                className="text-sm font-medium"
                                                htmlFor="proposed_timeframe"
                                            >
                                                {t('Proposed timeframe')}
                                            </label>
                                            <select
                                                id="proposed_timeframe"
                                                value={
                                                    data.workflow_data
                                                        .proposed_timeframe
                                                }
                                                onChange={(event) =>
                                                    setWorkflowValue(
                                                        'proposed_timeframe',
                                                        event.target.value,
                                                    )
                                                }
                                                className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                                            >
                                                <option value="">
                                                    {t('Select')}
                                                </option>
                                                <option value="standard">
                                                    {t(
                                                        'Standard — within 30 working days',
                                                    )}
                                                </option>
                                                <option value="complex">
                                                    {t(
                                                        'Complex — more than 30 working days',
                                                    )}
                                                </option>
                                            </select>
                                        </div>
                                        <TextField
                                            id="proposed_resolution_due_date"
                                            label={t('Proposed due date')}
                                            type="date"
                                            value={
                                                data.workflow_data
                                                    .proposed_resolution_due_date
                                            }
                                            onChange={(value) =>
                                                setWorkflowValue(
                                                    'proposed_resolution_due_date',
                                                    value,
                                                )
                                            }
                                        />
                                        <div className="space-y-2">
                                            <label
                                                className="text-sm font-medium"
                                                htmlFor="sufficient_information"
                                            >
                                                {t(
                                                    'Sufficient information to investigate?',
                                                )}
                                            </label>
                                            <select
                                                id="sufficient_information"
                                                value={
                                                    data.workflow_data
                                                        .sufficient_information
                                                }
                                                onChange={(event) =>
                                                    setWorkflowValue(
                                                        'sufficient_information',
                                                        event.target.value,
                                                    )
                                                }
                                                className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                                            >
                                                <option value="">
                                                    {t('Select')}
                                                </option>
                                                <option value="1">
                                                    {t('Yes')}
                                                </option>
                                                <option value="0">
                                                    {t('No')}
                                                </option>
                                            </select>
                                        </div>
                                        {data.workflow_data
                                            .sufficient_information === '0' && (
                                            <>
                                                <TextField
                                                    id="additional_information_required"
                                                    label={t(
                                                        'Additional information required',
                                                    )}
                                                    value={
                                                        data.workflow_data
                                                            .additional_information_required
                                                    }
                                                    onChange={(value) =>
                                                        setWorkflowValue(
                                                            'additional_information_required',
                                                            value,
                                                        )
                                                    }
                                                />
                                                <TextField
                                                    id="additional_information_requested_at"
                                                    label={t(
                                                        'Date complainant notified',
                                                    )}
                                                    type="date"
                                                    value={
                                                        data.workflow_data
                                                            .additional_information_requested_at
                                                    }
                                                    onChange={(value) =>
                                                        setWorkflowValue(
                                                            'additional_information_requested_at',
                                                            value,
                                                        )
                                                    }
                                                />
                                            </>
                                        )}
                                    </section>
                                )}
                            {workflowStep?.action_type ===
                                'allocate_section' && (
                                <Select2Field
                                    id="section_id"
                                    required
                                    label={t('Forward to section')}
                                    value={data.section_id}
                                    onChange={(value) =>
                                        setData('section_id', value)
                                    }
                                    options={sectionOptions}
                                    placeholder={t('Select a section')}
                                    error={errors.section_id}
                                />
                            )}
                            {workflowStep?.action_type === 'assign_officer' && (
                                <div className="col-span-full space-y-2">
                                    <Select2Field
                                        id="officer_id"
                                        required
                                        label={t(
                                            'Assign investigating officer',
                                        )}
                                        value={data.officer_id}
                                        onChange={(value) =>
                                            setData('officer_id', value)
                                        }
                                        options={officers.map((officer) => ({
                                            value: String(officer.id),
                                            label: officer.name,
                                        }))}
                                        placeholder={t('Select an officer')}
                                        error={errors.officer_id}
                                    />
                                    {officers.length === 0 && (
                                        <p
                                            role="alert"
                                            className="text-sm text-destructive"
                                        >
                                            {t(
                                                'No active Helpdesk Officers are assigned to this section or available for assignment. Ask an administrator to assign an officer to this section first.',
                                            )}
                                        </p>
                                    )}
                                </div>
                            )}
                            {['prepare_resolution', 'investigation'].includes(
                                workflowStep?.action_type ?? '',
                            ) &&
                                data.workflow_decision === 'approve' && (
                                    <>
                                        {workflowStep?.action_type ===
                                            'investigation' && (
                                            <section className="col-span-full grid gap-4 rounded-md border p-4 sm:grid-cols-2">
                                                <h4 className="col-span-full font-medium">
                                                    {t(
                                                        'Investigation and recommendation — Appendix 4',
                                                    )}
                                                </h4>
                                                <fieldset className="col-span-full space-y-2">
                                                    <legend className="text-sm font-medium">
                                                        {t(
                                                            'Investigation strategy (select all that apply)',
                                                        )}
                                                    </legend>
                                                    {[
                                                        [
                                                            'meeting_with_complainant',
                                                            'Meeting(s) with complainant',
                                                        ],
                                                        [
                                                            'internal_review',
                                                            'Internal review',
                                                        ],
                                                        [
                                                            'review_available_material',
                                                            'Review available material',
                                                        ],
                                                        [
                                                            'investigation',
                                                            'Investigation',
                                                        ],
                                                        [
                                                            'telephone_interview',
                                                            'Telephone interview(s) with complainant',
                                                        ],
                                                        ['other', 'Other'],
                                                    ].map(([value, label]) => {
                                                        const selected =
                                                            data.workflow_data.investigation_strategy
                                                                .split(',')
                                                                .includes(
                                                                    value,
                                                                );

                                                        return (
                                                            <label
                                                                key={value}
                                                                className="flex items-center gap-2 text-sm"
                                                            >
                                                                <input
                                                                    type="checkbox"
                                                                    checked={
                                                                        selected
                                                                    }
                                                                    onChange={(
                                                                        event,
                                                                    ) => {
                                                                        const values =
                                                                            new Set(
                                                                                data.workflow_data.investigation_strategy
                                                                                    .split(
                                                                                        ',',
                                                                                    )
                                                                                    .filter(
                                                                                        Boolean,
                                                                                    ),
                                                                            );

                                                                        if (
                                                                            event
                                                                                .target
                                                                                .checked
                                                                        ) {
                                                                            values.add(
                                                                                value,
                                                                            );
                                                                        } else {
                                                                            values.delete(
                                                                                value,
                                                                            );
                                                                        }

                                                                        setWorkflowValue(
                                                                            'investigation_strategy',
                                                                            [
                                                                                ...values,
                                                                            ].join(
                                                                                ',',
                                                                            ),
                                                                        );
                                                                    }}
                                                                />
                                                                {t(label)}
                                                            </label>
                                                        );
                                                    })}
                                                </fieldset>
                                                {data.workflow_data.investigation_strategy
                                                    .split(',')
                                                    .includes('other') && (
                                                    <TextField
                                                        id="investigation_strategy_other"
                                                        label={t(
                                                            'Specify other strategy',
                                                        )}
                                                        value={
                                                            data.workflow_data
                                                                .investigation_strategy_other
                                                        }
                                                        onChange={(value) =>
                                                            setWorkflowValue(
                                                                'investigation_strategy_other',
                                                                value,
                                                            )
                                                        }
                                                    />
                                                )}
                                                <div className="col-span-full space-y-2">
                                                    <label
                                                        className="text-sm font-medium"
                                                        htmlFor="investigation_stages"
                                                    >
                                                        {t(
                                                            'Key stages of investigation (for example, interview dates)',
                                                        )}
                                                    </label>
                                                    <textarea
                                                        id="investigation_stages"
                                                        rows={3}
                                                        value={
                                                            data.workflow_data
                                                                .investigation_stages
                                                        }
                                                        onChange={(event) =>
                                                            setWorkflowValue(
                                                                'investigation_stages',
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                        className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                                                    />
                                                </div>
                                                <fieldset className="col-span-full space-y-2">
                                                    <legend className="text-sm font-medium">
                                                        {t(
                                                            'Recommendation (select all that apply)',
                                                        )}
                                                    </legend>
                                                    {[
                                                        [
                                                            'written_verbal_apology',
                                                            'Written/verbal apology',
                                                        ],
                                                        [
                                                            'explanation',
                                                            'Explanation',
                                                        ],
                                                        [
                                                            'policy_procedure_review',
                                                            'Policy/procedure review',
                                                        ],
                                                        [
                                                            'change_to_service',
                                                            'Change to service',
                                                        ],
                                                        [
                                                            'staff_training',
                                                            'Staff training',
                                                        ],
                                                        ['other', 'Other'],
                                                    ].map(([value, label]) => {
                                                        const selected =
                                                            data.workflow_data.recommendations
                                                                .split(',')
                                                                .includes(
                                                                    value,
                                                                );

                                                        return (
                                                            <label
                                                                key={value}
                                                                className="flex items-center gap-2 text-sm"
                                                            >
                                                                <input
                                                                    type="checkbox"
                                                                    checked={
                                                                        selected
                                                                    }
                                                                    onChange={(
                                                                        event,
                                                                    ) => {
                                                                        const values =
                                                                            new Set(
                                                                                data.workflow_data.recommendations
                                                                                    .split(
                                                                                        ',',
                                                                                    )
                                                                                    .filter(
                                                                                        Boolean,
                                                                                    ),
                                                                            );

                                                                        if (
                                                                            event
                                                                                .target
                                                                                .checked
                                                                        ) {
                                                                            values.add(
                                                                                value,
                                                                            );
                                                                        } else {
                                                                            values.delete(
                                                                                value,
                                                                            );
                                                                        }

                                                                        setWorkflowValue(
                                                                            'recommendations',
                                                                            [
                                                                                ...values,
                                                                            ].join(
                                                                                ',',
                                                                            ),
                                                                        );
                                                                    }}
                                                                />
                                                                {t(label)}
                                                            </label>
                                                        );
                                                    })}
                                                </fieldset>
                                                {data.workflow_data.recommendations
                                                    .split(',')
                                                    .includes('other') && (
                                                    <TextField
                                                        id="recommendation_other"
                                                        label={t(
                                                            'Specify other recommendation',
                                                        )}
                                                        value={
                                                            data.workflow_data
                                                                .recommendation_other
                                                        }
                                                        onChange={(value) =>
                                                            setWorkflowValue(
                                                                'recommendation_other',
                                                                value,
                                                            )
                                                        }
                                                    />
                                                )}
                                                <div className="col-span-full space-y-2">
                                                    <label
                                                        className="text-sm font-medium"
                                                        htmlFor="recommendation_description"
                                                    >
                                                        {t(
                                                            'Description of recommendation',
                                                        )}
                                                    </label>
                                                    <textarea
                                                        id="recommendation_description"
                                                        rows={3}
                                                        value={
                                                            data.workflow_data
                                                                .recommendation_description
                                                        }
                                                        onChange={(event) =>
                                                            setWorkflowValue(
                                                                'recommendation_description',
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                        className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                                                    />
                                                </div>
                                            </section>
                                        )}
                                        <div className="col-span-full space-y-2">
                                            <label
                                                className="text-sm font-medium"
                                                htmlFor="corrective_action"
                                            >
                                                {t('Agreed corrective action')}
                                            </label>
                                            <textarea
                                                id="corrective_action"
                                                rows={3}
                                                value={
                                                    data.workflow_data
                                                        .corrective_action
                                                }
                                                onChange={(event) =>
                                                    setData('workflow_data', {
                                                        ...data.workflow_data,
                                                        corrective_action:
                                                            event.target.value,
                                                    })
                                                }
                                                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <TextField
                                            id="action_owner"
                                            label={t('Corrective action owner')}
                                            value={
                                                data.workflow_data.action_owner
                                            }
                                            onChange={(value) =>
                                                setData('workflow_data', {
                                                    ...data.workflow_data,
                                                    action_owner: value,
                                                })
                                            }
                                        />
                                        <TextField
                                            id="action_due_at"
                                            label={t(
                                                'Corrective action due date',
                                            )}
                                            value={
                                                data.workflow_data.action_due_at
                                            }
                                            onChange={(value) =>
                                                setData('workflow_data', {
                                                    ...data.workflow_data,
                                                    action_due_at: value,
                                                })
                                            }
                                            type="date"
                                        />
                                        <div className="col-span-full space-y-2">
                                            <label
                                                className="text-sm font-medium"
                                                htmlFor="resolution_html"
                                            >
                                                {t('Proposed resolution draft')}
                                            </label>
                                            <RichTextEditor
                                                id="resolution_html"
                                                label={t(
                                                    'Proposed resolution draft',
                                                )}
                                                value={data.resolution_html}
                                                onChange={(value) =>
                                                    setData(
                                                        'resolution_html',
                                                        value,
                                                    )
                                                }
                                            />
                                            {errors.resolution_html && (
                                                <p
                                                    role="alert"
                                                    className="text-sm text-destructive"
                                                >
                                                    {errors.resolution_html}
                                                </p>
                                            )}
                                        </div>
                                    </>
                                )}
                            {[
                                'final_approval',
                                'decision_approval',
                                'closure',
                                'escalation',
                                'monitoring',
                            ].includes(workflowStep?.action_type ?? '') && (
                                <div className="col-span-full space-y-2">
                                    <label className="text-sm font-medium">
                                        {t(
                                            'Resolution draft submitted for approval',
                                        )}
                                    </label>
                                    {resolutionDraft ? (
                                        <RichTextEditor
                                            id="resolution_draft_preview"
                                            label={t(
                                                'Resolution draft submitted for approval',
                                            )}
                                            value={
                                                resolutionDraft.resolution_text
                                            }
                                            onChange={() => undefined}
                                            disabled
                                        />
                                    ) : (
                                        <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
                                            {t(
                                                'No resolution draft has been submitted yet.',
                                            )}
                                        </p>
                                    )}
                                    {workflowStep?.action_type ===
                                        'decision_approval' && (
                                        <section className="grid gap-4 rounded-md border p-4 sm:grid-cols-2">
                                            <h4 className="col-span-full font-medium">
                                                {t(
                                                    'Approval form — Appendix 4',
                                                )}
                                            </h4>
                                            <div className="space-y-2">
                                                <label
                                                    className="text-sm font-medium"
                                                    htmlFor="approval_status"
                                                >
                                                    {t('Approval')}
                                                </label>
                                                <select
                                                    id="approval_status"
                                                    value={
                                                        data.workflow_data
                                                            .approval_status
                                                    }
                                                    onChange={(event) => {
                                                        const approvalStatus =
                                                            event.target.value;
                                                        setData((current) => ({
                                                            ...current,
                                                            workflow_data: {
                                                                ...current.workflow_data,
                                                                approval_status:
                                                                    approvalStatus,
                                                            },
                                                            ...(approvalStatus
                                                                ? {
                                                                      workflow_decision:
                                                                          approvalStatus ===
                                                                          '1'
                                                                              ? 'approve'
                                                                              : 'reject',
                                                                  }
                                                                : {}),
                                                        }));
                                                    }}
                                                    className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                                                >
                                                    <option value="">
                                                        {t('Select')}
                                                    </option>
                                                    <option value="1">
                                                        {t('Yes')}
                                                    </option>
                                                    <option value="0">
                                                        {t('No')}
                                                    </option>
                                                </select>
                                            </div>
                                            {data.workflow_data
                                                .approval_status === '0' && (
                                                <TextField
                                                    id="approval_not_approved_reason"
                                                    label={t('If no, why?')}
                                                    value={
                                                        data.workflow_data
                                                            .approval_not_approved_reason
                                                    }
                                                    onChange={(value) =>
                                                        setWorkflowValue(
                                                            'approval_not_approved_reason',
                                                            value,
                                                        )
                                                    }
                                                />
                                            )}
                                            <div className="col-span-full space-y-2">
                                                <label
                                                    className="text-sm font-medium"
                                                    htmlFor="approval_decision"
                                                >
                                                    {t('Decision')}
                                                </label>
                                                <textarea
                                                    id="approval_decision"
                                                    rows={3}
                                                    value={
                                                        data.workflow_data
                                                            .approval_decision
                                                    }
                                                    onChange={(event) =>
                                                        setWorkflowValue(
                                                            'approval_decision',
                                                            event.target.value,
                                                        )
                                                    }
                                                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                                                />
                                            </div>
                                        </section>
                                    )}
                                    {workflowStep?.action_type === 'closure' &&
                                        data.workflow_decision ===
                                            'approve' && (
                                            <>
                                                <div className="space-y-2">
                                                    <label
                                                        className="text-sm font-medium"
                                                        htmlFor="acceptance"
                                                    >
                                                        {t(
                                                            'Remedy accepted and verified?',
                                                        )}
                                                    </label>
                                                    <select
                                                        id="acceptance"
                                                        required
                                                        value={
                                                            data.workflow_data
                                                                .acceptance
                                                        }
                                                        onChange={(event) =>
                                                            setData(
                                                                'workflow_data',
                                                                {
                                                                    ...data.workflow_data,
                                                                    acceptance:
                                                                        event
                                                                            .target
                                                                            .value,
                                                                },
                                                            )
                                                        }
                                                        className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                                                    >
                                                        <option value="">
                                                            {t('Select')}
                                                        </option>
                                                        <option value="1">
                                                            {t('Yes')}
                                                        </option>
                                                        <option value="0">
                                                            {t('No')}
                                                        </option>
                                                    </select>
                                                </div>
                                                <div className="space-y-2">
                                                    <label
                                                        className="text-sm font-medium"
                                                        htmlFor="satisfaction_rating"
                                                    >
                                                        {t(
                                                            'Satisfaction rating',
                                                        )}
                                                    </label>
                                                    <select
                                                        id="satisfaction_rating"
                                                        required
                                                        value={
                                                            data.workflow_data
                                                                .satisfaction_rating
                                                        }
                                                        onChange={(event) =>
                                                            setData(
                                                                'workflow_data',
                                                                {
                                                                    ...data.workflow_data,
                                                                    satisfaction_rating:
                                                                        event
                                                                            .target
                                                                            .value,
                                                                },
                                                            )
                                                        }
                                                        className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                                                    >
                                                        <option value="">
                                                            {t('Select rating')}
                                                        </option>
                                                        {[1, 2, 3, 4, 5].map(
                                                            (rating) => (
                                                                <option
                                                                    key={rating}
                                                                    value={
                                                                        rating
                                                                    }
                                                                >
                                                                    {rating}
                                                                </option>
                                                            ),
                                                        )}
                                                    </select>
                                                </div>
                                                <TextField
                                                    id="decision_communicated_at"
                                                    label={t(
                                                        'Date decision communicated',
                                                    )}
                                                    type="date"
                                                    value={
                                                        data.workflow_data
                                                            .decision_communicated_at
                                                    }
                                                    onChange={(value) =>
                                                        setWorkflowValue(
                                                            'decision_communicated_at',
                                                            value,
                                                        )
                                                    }
                                                />
                                                <div className="space-y-2">
                                                    <label
                                                        className="text-sm font-medium"
                                                        htmlFor="complainant_satisfied"
                                                    >
                                                        {t(
                                                            'Was the complainant satisfied with the outcome?',
                                                        )}
                                                    </label>
                                                    <select
                                                        id="complainant_satisfied"
                                                        value={
                                                            data.workflow_data
                                                                .complainant_satisfied
                                                        }
                                                        onChange={(event) =>
                                                            setWorkflowValue(
                                                                'complainant_satisfied',
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                        className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                                                    >
                                                        <option value="">
                                                            {t('Select')}
                                                        </option>
                                                        <option value="1">
                                                            {t('Yes')}
                                                        </option>
                                                        <option value="0">
                                                            {t('No')}
                                                        </option>
                                                    </select>
                                                </div>
                                                {(data.workflow_data
                                                    .complainant_satisfied ===
                                                    '0' ||
                                                    data.workflow_data
                                                        .acceptance ===
                                                        '0') && (
                                                    <div className="space-y-2">
                                                        <label
                                                            className="text-sm font-medium"
                                                            htmlFor="external_review_advised"
                                                        >
                                                            {t(
                                                                'Was the complainant notified of the right to external review?',
                                                            )}
                                                        </label>
                                                        <select
                                                            id="external_review_advised"
                                                            value={
                                                                data
                                                                    .workflow_data
                                                                    .external_review_advised
                                                            }
                                                            onChange={(event) =>
                                                                setWorkflowValue(
                                                                    'external_review_advised',
                                                                    event.target
                                                                        .value,
                                                                )
                                                            }
                                                            className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                                                        >
                                                            <option value="">
                                                                {t('Select')}
                                                            </option>
                                                            <option value="1">
                                                                {t('Yes')}
                                                            </option>
                                                            <option value="0">
                                                                {t('No')}
                                                            </option>
                                                        </select>
                                                    </div>
                                                )}
                                            </>
                                        )}
                                    {workflowStep?.action_type ===
                                        'escalation' &&
                                        data.workflow_decision ===
                                            'approve' && (
                                            <>
                                                <div className="space-y-2">
                                                    <label
                                                        className="text-sm font-medium"
                                                        htmlFor="external_review_requested"
                                                    >
                                                        {t(
                                                            'Does the complainant request an external review?',
                                                        )}
                                                    </label>
                                                    <select
                                                        id="external_review_requested"
                                                        value={
                                                            data.workflow_data
                                                                .external_review_requested
                                                        }
                                                        onChange={(event) =>
                                                            setWorkflowValue(
                                                                'external_review_requested',
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                        className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                                                    >
                                                        <option value="">
                                                            {t('Select')}
                                                        </option>
                                                        <option value="1">
                                                            {t('Yes')}
                                                        </option>
                                                        <option value="0">
                                                            {t('No')}
                                                        </option>
                                                    </select>
                                                </div>
                                                {data.workflow_data
                                                    .external_review_requested ===
                                                    '1' && (
                                                    <>
                                                        <TextField
                                                            id="referral_authority"
                                                            required
                                                            label={t(
                                                                'Referral authority',
                                                            )}
                                                            value={
                                                                data
                                                                    .workflow_data
                                                                    .referral_authority
                                                            }
                                                            onChange={(value) =>
                                                                setWorkflowValue(
                                                                    'referral_authority',
                                                                    value,
                                                                )
                                                            }
                                                        />
                                                        <TextField
                                                            id="referral_date"
                                                            required
                                                            label={t(
                                                                'Referral date',
                                                            )}
                                                            value={
                                                                data
                                                                    .workflow_data
                                                                    .referral_date
                                                            }
                                                            onChange={(value) =>
                                                                setWorkflowValue(
                                                                    'referral_date',
                                                                    value,
                                                                )
                                                            }
                                                            type="date"
                                                        />
                                                    </>
                                                )}
                                            </>
                                        )}
                                    {workflowStep?.action_type ===
                                        'monitoring' &&
                                        data.workflow_decision ===
                                            'approve' && (
                                            <>
                                                <div className="col-span-full space-y-2">
                                                    <label
                                                        className="text-sm font-medium"
                                                        htmlFor="monitoring_notes"
                                                    >
                                                        {t(
                                                            'Monitoring and reporting notes',
                                                        )}
                                                    </label>
                                                    <textarea
                                                        id="monitoring_notes"
                                                        required
                                                        rows={4}
                                                        value={
                                                            data.workflow_data
                                                                .monitoring_notes
                                                        }
                                                        onChange={(event) =>
                                                            setWorkflowValue(
                                                                'monitoring_notes',
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                        className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <label
                                                        className="text-sm font-medium"
                                                        htmlFor="register_updated"
                                                    >
                                                        {t(
                                                            'Has the Grievance Register been updated?',
                                                        )}
                                                    </label>
                                                    <select
                                                        id="register_updated"
                                                        value={
                                                            data.workflow_data
                                                                .register_updated
                                                        }
                                                        onChange={(event) =>
                                                            setWorkflowValue(
                                                                'register_updated',
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                        className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                                                    >
                                                        <option value="">
                                                            {t('Select')}
                                                        </option>
                                                        <option value="1">
                                                            {t('Yes')}
                                                        </option>
                                                        <option value="0">
                                                            {t('No')}
                                                        </option>
                                                    </select>
                                                </div>
                                                {data.workflow_data
                                                    .register_updated ===
                                                    '0' && (
                                                    <TextField
                                                        id="register_update_reason"
                                                        label={t(
                                                            'If no, why not?',
                                                        )}
                                                        value={
                                                            data.workflow_data
                                                                .register_update_reason
                                                        }
                                                        onChange={(value) =>
                                                            setWorkflowValue(
                                                                'register_update_reason',
                                                                value,
                                                            )
                                                        }
                                                    />
                                                )}
                                                <div className="col-span-full space-y-2">
                                                    <label
                                                        className="text-sm font-medium"
                                                        htmlFor="register_notes"
                                                    >
                                                        {t('Help Desk notes')}
                                                    </label>
                                                    <textarea
                                                        id="register_notes"
                                                        rows={3}
                                                        value={
                                                            data.workflow_data
                                                                .register_notes
                                                        }
                                                        onChange={(event) =>
                                                            setWorkflowValue(
                                                                'register_notes',
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                        className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                                                    />
                                                </div>
                                            </>
                                        )}
                                </div>
                            )}
                            <div className="col-span-full space-y-2">
                                <FileDropzone
                                    multiple
                                    maxFiles={5}
                                    maxSizeMB={20}
                                    accept={{
                                        'application/pdf': ['.pdf'],
                                        'application/msword': ['.doc'],
                                        'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
                                            ['.docx'],
                                        'application/vnd.ms-excel': ['.xls'],
                                        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':
                                            ['.xlsx'],
                                        'text/csv': ['.csv'],
                                        'image/jpeg': ['.jpg', '.jpeg'],
                                        'image/png': ['.png'],
                                    }}
                                    value={data.documents}
                                    onChange={(files) =>
                                        setData('documents', files)
                                    }
                                    label={t('Supporting documents')}
                                    helperText={t(
                                        'Up to five private files, 20 MB each. Files are added to this workflow step and remain visible to authorized officers.',
                                    )}
                                />
                                {errors.documents && (
                                    <p
                                        role="alert"
                                        className="text-sm text-destructive"
                                    >
                                        {errors.documents}
                                    </p>
                                )}
                            </div>
                            <div className="col-span-full flex flex-wrap justify-end gap-2 border-t pt-4">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => window.history.back()}
                                >
                                    {t('Cancel')}
                                </Button>
                                <Button
                                    type="button"
                                    disabled={processing || workflowSubmitting}
                                    onClick={workflowAction}
                                >
                                    {processing || workflowSubmitting
                                        ? t('Submitting…')
                                        : data.workflow_decision === 'record_finding'
                                          ? t('Save investigation finding')
                                          : t('Submit workflow action')}
                                </Button>
                            </div>
                        </>
                    ) : (
                        <p className="rounded-md bg-muted/40 p-3 text-sm text-muted-foreground">
                            {t(
                                'This grievance is waiting for the authorized workflow officer. You can review the case details and documents above.',
                            )}
                        </p>
                    )}
                </section>
            </FormLayout>
        );
    }

    return (
        <FormLayout
            title={isEdit ? t('Edit Grievance') : t('Register Grievance')}
            description={
                isEdit
                    ? t('Update case :ref.', {
                          ref: referenceNo,
                      })
                    : t('Register a new grievance on behalf of a complainant.')
            }
            breadcrumbs={[
                {
                    label: t('Grievances'),
                    icon: FileWarning,
                    href: route('grievances.index'),
                },
                {
                    label: isEdit
                        ? t('Edit Grievance')
                        : t('Register Grievance'),
                },
            ]}
            onSubmit={submit}
            processing={processing}
            submitLabel={
                canSave
                    ? isEdit
                        ? t('Save changes')
                        : t('Register Grievance')
                    : undefined
            }
            hideFooter={isEdit && !canSave}
        >
            {isEdit && grievance && (
                <div className="flex items-center gap-3 rounded-md border bg-muted/40 px-3 py-2 text-sm">
                    <span className="font-mono text-muted-foreground">
                        {grievance.tracking_no}
                    </span>
                    {referenceNo && (
                        <span className="font-mono font-medium">{referenceNo}</span>
                    )}
                    <Badge variant={statusVariant(grievance.status)}>
                        {statusLabel(grievance.status)}
                    </Badge>
                    <span className="ml-auto text-xs text-muted-foreground">
                        {t(
                            'Status changes happen from the case detail page, not here.',
                        )}
                    </span>
                </div>
            )}

            {isEdit && workflowStep && (
                <section className="col-span-full space-y-1 rounded-md border border-primary/30 bg-primary/5 p-4">
                    <h2 className="font-semibold">
                        Current workflow: {workflowStep.name}
                    </h2>
                    {workflowStep.description && (
                        <p className="text-sm text-muted-foreground">
                            {workflowStep.description}
                        </p>
                    )}
                    {workflowStep.approval_target_step && (
                        <p className="text-xs text-muted-foreground">
                            On approval, this case routes to level{' '}
                            {workflowStep.approval_target_step}.
                        </p>
                    )}
                    {workflowStep.rejection_action === 'return_to_step' && (
                        <p className="text-xs text-muted-foreground">
                            Rejection returns this case to level{' '}
                            {workflowStep.rejection_target_step}.
                        </p>
                    )}
                </section>
            )}

            <StatusField
                id="is_anonymous"
                label={t('Anonymous Submission')}
                value={data.is_anonymous}
                onChange={(v) => setData('is_anonymous', v)}
                error={errors.is_anonymous}
                activeLabel={t('Anonymous')}
                inactiveLabel={t('Named')}
            />

            {!isAnonymous && !isEdit && (
                <section className="col-span-full grid gap-4 rounded-md border p-4 sm:grid-cols-2">
                    <h3 className="col-span-full font-semibold">
                        {t('Complainant details — Appendix 3')}
                    </h3>
                    <TextField
                        id="complainant_title"
                        label={t('Title')}
                        value={data.complainant_title}
                        onChange={(value) =>
                            setData('complainant_title', value)
                        }
                        error={errors.complainant_title}
                    />
                    <TextField
                        id="complainant_first_name"
                        label={t('First name')}
                        value={data.complainant_first_name}
                        onChange={(value) =>
                            setData('complainant_first_name', value)
                        }
                        error={errors.complainant_first_name}
                    />
                    <TextField
                        id="complainant_surname"
                        label={t('Surname')}
                        value={data.complainant_surname}
                        onChange={(value) =>
                            setData('complainant_surname', value)
                        }
                        error={errors.complainant_surname}
                    />
                    <PhoneField
                        id="complainant_phone"
                        label={t('Phone')}
                        value={data.complainant_phone}
                        onChange={(value) =>
                            setData('complainant_phone', value)
                        }
                        error={errors.complainant_phone}
                    />
                    <TextField
                        id="complainant_mobile_phone"
                        label={t('Mobile phone')}
                        value={data.complainant_mobile_phone}
                        onChange={(value) =>
                            setData('complainant_mobile_phone', value)
                        }
                        error={errors.complainant_mobile_phone}
                    />
                    <TextField
                        id="complainant_email"
                        label={t('Email')}
                        value={data.complainant_email}
                        onChange={(value) =>
                            setData('complainant_email', value)
                        }
                        error={errors.complainant_email}
                    />
                    <TextField
                        id="complainant_address"
                        label={t('Postal address')}
                        value={data.complainant_address}
                        onChange={(value) =>
                            setData('complainant_address', value)
                        }
                        error={errors.complainant_address}
                    />
                    <TextField
                        id="complainant_postcode"
                        label={t('Postcode')}
                        value={data.complainant_postcode}
                        onChange={(value) =>
                            setData('complainant_postcode', value)
                        }
                        error={errors.complainant_postcode}
                    />
                    <div className="space-y-2">
                        <label
                            className="text-sm font-medium"
                            htmlFor="preferred_contact_method"
                        >
                            {t('Preferred contact method')}
                        </label>
                        <select
                            id="preferred_contact_method"
                            value={data.preferred_contact_method}
                            onChange={(event) =>
                                setData(
                                    'preferred_contact_method',
                                    event.target.value,
                                )
                            }
                            className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                        >
                            <option value="">{t('Select')}</option>
                            <option value="mobile">{t('Mobile')}</option>
                            <option value="phone">{t('Phone')}</option>
                            <option value="letter">{t('Letter')}</option>
                            <option value="email">{t('Email')}</option>
                        </select>
                    </div>
                </section>
            )}

            {!isAnonymous && isEdit && (
                <>
                    <TextField
                        id="complainant_name"
                        label={t('Complainant Name')}
                        value={data.complainant_name}
                        onChange={(v) => setData('complainant_name', v)}
                        error={errors.complainant_name}
                    />
                    <PhoneField
                        id="complainant_phone"
                        label={t('Phone')}
                        value={data.complainant_phone}
                        onChange={(v) => setData('complainant_phone', v)}
                        error={errors.complainant_phone}
                    />
                    <TextField
                        id="complainant_email"
                        label={t('Email')}
                        value={data.complainant_email}
                        onChange={(v) => setData('complainant_email', v)}
                        error={errors.complainant_email}
                    />
                </>
            )}

            {!isEdit && (
                <section className="col-span-full grid gap-4 rounded-md border p-4 sm:grid-cols-2">
                    <h3 className="col-span-full font-semibold">
                        {t('Incident and resolution — Appendix 3')}
                    </h3>
                    <TextField
                        id="incident_date"
                        label={t('Incident date')}
                        type="date"
                        value={data.incident_date}
                        onChange={(value) => setData('incident_date', value)}
                        error={errors.incident_date}
                    />
                    <TextField
                        id="location_description"
                        label={t('Incident location')}
                        value={data.location_description}
                        onChange={(value) =>
                            setData('location_description', value)
                        }
                        error={errors.location_description}
                    />
                    <div className="space-y-2">
                        <label
                            className="text-sm font-medium"
                            htmlFor="informal_resolution_attempted"
                        >
                            {t('Have you tried to resolve this informally?')}
                        </label>
                        <select
                            id="informal_resolution_attempted"
                            value={data.informal_resolution_attempted}
                            onChange={(event) =>
                                setData(
                                    'informal_resolution_attempted',
                                    event.target.value,
                                )
                            }
                            className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                        >
                            <option value="">{t('Select')}</option>
                            <option value="1">{t('Yes')}</option>
                            <option value="0">{t('No')}</option>
                        </select>
                    </div>
                    {data.informal_resolution_attempted === '1' && (
                        <TextField
                            id="informal_resolution_details"
                            label={t('Informal resolution attempt details')}
                            value={data.informal_resolution_details}
                            onChange={(value) =>
                                setData('informal_resolution_details', value)
                            }
                            error={errors.informal_resolution_details}
                        />
                    )}
                    <div className="space-y-2">
                        <label
                            className="text-sm font-medium"
                            htmlFor="is_previously_lodged"
                        >
                            {t(
                                'Have you previously lodged a grievance about this matter?',
                            )}
                        </label>
                        <select
                            id="is_previously_lodged"
                            value={data.is_previously_lodged}
                            onChange={(event) =>
                                setData(
                                    'is_previously_lodged',
                                    event.target.value,
                                )
                            }
                            className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                        >
                            <option value="">{t('Select')}</option>
                            <option value="1">{t('Yes')}</option>
                            <option value="0">{t('No')}</option>
                        </select>
                    </div>
                    {data.is_previously_lodged === '1' && (
                        <TextField
                            id="previous_grievance_details"
                            label={t('Previous grievance details')}
                            value={data.previous_grievance_details}
                            onChange={(value) =>
                                setData('previous_grievance_details', value)
                            }
                            error={errors.previous_grievance_details}
                        />
                    )}
                    <div className="space-y-2">
                        <label
                            className="text-sm font-medium"
                            htmlFor="lodged_with_other_agency"
                        >
                            {t('Have you lodged this with another agency?')}
                        </label>
                        <select
                            id="lodged_with_other_agency"
                            value={data.lodged_with_other_agency}
                            onChange={(event) =>
                                setData(
                                    'lodged_with_other_agency',
                                    event.target.value,
                                )
                            }
                            className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                        >
                            <option value="">{t('Select')}</option>
                            <option value="1">{t('Yes')}</option>
                            <option value="0">{t('No')}</option>
                        </select>
                    </div>
                    {data.lodged_with_other_agency === '1' && (
                        <TextField
                            id="other_agency_name"
                            label={t('Other agency name')}
                            value={data.other_agency_name}
                            onChange={(value) =>
                                setData('other_agency_name', value)
                            }
                            error={errors.other_agency_name}
                        />
                    )}
                    <TextField
                        id="people_involved"
                        label={t('People involved')}
                        value={data.people_involved}
                        onChange={(value) => setData('people_involved', value)}
                        error={errors.people_involved}
                    />
                    <TextField
                        id="requested_resolution"
                        label={t('What outcome or resolution are you seeking?')}
                        value={data.requested_resolution}
                        onChange={(value) =>
                            setData('requested_resolution', value)
                        }
                        error={errors.requested_resolution}
                    />
                </section>
            )}

            <Select2Field
                id="grievance_category_id"
                required
                label={t('Category')}
                value={data.grievance_category_id}
                onChange={handleCategoryChange}
                options={categoryOptions}
                placeholder={t('Select a category')}
                error={errors.grievance_category_id}
            />

            <Select2Field
                id="channel_id"
                required
                label={t('Intake Channel')}
                value={data.channel_id}
                onChange={(v) => setData('channel_id', v)}
                options={channelOptions}
                placeholder={t('How did this complaint reach you?')}
                error={errors.channel_id}
            />

            <Select2Field
                id="district_id"
                required
                label={t('District')}
                value={data.district_id}
                onChange={(v) => setData('district_id', v)}
                options={districtOptions}
                placeholder={t('Select a district')}
                error={errors.district_id}
            />

            {(!isEdit || workflowStep?.action_type === 'allocate_division') && (
                <Select2Field
                    id="division_id"
                    label={t('Division')}
                    value={data.division_id}
                    onChange={(v) => {
                        setData('division_id', v);
                        setData('section_id', '');
                    }}
                    options={divisionOptions}
                    placeholder={t('Select a division')}
                    error={errors.division_id}
                />
            )}

            {(!isEdit || workflowStep?.action_type === 'allocate_section') && (
                <Select2Field
                    id="section_id"
                    label={t('Section')}
                    value={data.section_id}
                    onChange={(v) => setData('section_id', v)}
                    options={sectionOptions}
                    placeholder={
                        data.division_id
                            ? t('Select a section')
                            : t('Select a division first')
                    }
                    error={errors.section_id}
                />
            )}

            {isEdit && workflowStep?.action_type === 'assign_officer' && (
                <Select2Field
                    id="officer_id"
                    label={t('Investigating Officer')}
                    value={data.officer_id}
                    onChange={(value) => setData('officer_id', value)}
                    options={officers.map((officer) => ({
                        value: String(officer.id),
                        label: officer.name,
                    }))}
                    placeholder={t('Select an officer before forwarding')}
                    error={errors.officer_id}
                />
            )}

            <Select2Field
                id="priority"
                required
                label={t('Priority')}
                value={data.priority}
                onChange={(v) =>
                    setData('priority', v as FormValues['priority'])
                }
                options={[
                    { value: 'low', label: t('Low') },
                    { value: 'normal', label: t('Normal') },
                    { value: 'high', label: t('High') },
                ]}
                error={errors.priority}
            />

            <div className="space-y-1.5">
                <label htmlFor="description" className="text-sm font-medium">
                    {t('Description')}{' '}
                    <span className="text-destructive">*</span>
                </label>
                <textarea
                    id="description"
                    rows={5}
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    value={data.description}
                    onChange={(e) => setData('description', e.target.value)}
                    placeholder={t('Describe the grievance in detail…')}
                />
                {errors.description && (
                    <p className="text-sm text-destructive">
                        {errors.description}
                    </p>
                )}
            </div>

            <div className="space-y-1.5">
                <label htmlFor="remarks" className="text-sm font-medium">
                    {t('Workflow notes or rejection reason')}
                </label>
                <textarea
                    id="remarks"
                    rows={4}
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    value={data.remarks}
                    onChange={(e) => setData('remarks', e.target.value)}
                    placeholder={t(
                        'Add investigation notes or handover remarks…',
                    )}
                />
                {errors.remarks && (
                    <p className="text-sm text-destructive">{errors.remarks}</p>
                )}
            </div>

            {isEdit &&
                ['prepare_resolution', 'investigation'].includes(
                    workflowStep?.action_type ?? '',
                ) && (
                    <div className="col-span-full space-y-2">
                        <label
                            className="text-sm font-medium"
                            htmlFor="resolution_html"
                        >
                            {t('Proposed resolution draft')}
                        </label>
                        <RichTextEditor
                            id="resolution_html"
                            label={t('Proposed resolution draft')}
                            value={data.resolution_html}
                            onChange={(value) =>
                                setData('resolution_html', value)
                            }
                            disabled={
                                !canOperateWorkflow ||
                                !['in_progress', 'escalated'].includes(
                                    grievance?.status ?? '',
                                )
                            }
                        />
                        {errors.resolution_html && (
                            <p
                                role="alert"
                                className="text-sm text-destructive"
                            >
                                {errors.resolution_html}
                            </p>
                        )}
                    </div>
                )}

            {isEdit &&
                ['final_approval', 'decision_approval'].includes(
                    workflowStep?.action_type ?? '',
                ) && (
                    <div className="col-span-full space-y-2">
                        <label
                            className="text-sm font-medium"
                            htmlFor="resolution_draft_preview"
                        >
                            {t('Resolution draft submitted for approval')}
                        </label>
                        {resolutionDraft ? (
                            <RichTextEditor
                                id="resolution_draft_preview"
                                label={t(
                                    'Resolution draft submitted for approval',
                                )}
                                value={resolutionDraft.resolution_text}
                                onChange={() => undefined}
                                disabled
                            />
                        ) : (
                            <p
                                role="alert"
                                className="text-sm text-destructive"
                            >
                                {t(
                                    'No resolution draft has been submitted yet.',
                                )}
                            </p>
                        )}
                    </div>
                )}

            {isEdit && workflowStep && canOperateWorkflow && (
                <div className="col-span-full space-y-2">
                    <label
                        className="text-sm font-medium"
                        htmlFor="workflow_documents"
                    >
                        {t('Workflow documents')}
                    </label>
                    <input
                        id="workflow_documents"
                        type="file"
                        multiple
                        accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.jpg,.jpeg,.png"
                        onChange={(event) =>
                            setData(
                                'documents',
                                Array.from(event.target.files ?? []),
                            )
                        }
                        className="block w-full rounded-md border bg-background p-2 text-sm file:mr-3 file:rounded file:border-0 file:bg-muted file:px-3 file:py-1"
                    />
                    <p className="text-xs text-muted-foreground">
                        {t(
                            'Up to five private files, 20 MB each. They are only available to authorized staff.',
                        )}
                    </p>
                    {data.documents.length > 0 && (
                        <ul className="list-inside list-disc text-sm">
                            {data.documents.map((file) => (
                                <li key={`${file.name}-${file.size}`}>
                                    {file.name}
                                </li>
                            ))}
                        </ul>
                    )}
                    {errors.documents && (
                        <p role="alert" className="text-sm text-destructive">
                            {errors.documents}
                        </p>
                    )}
                </div>
            )}

            {isEdit && (
                <TextField
                    id="location_description"
                    label={t('Location')}
                    value={data.location_description}
                    onChange={(v) => setData('location_description', v)}
                    error={errors.location_description}
                    placeholder={t(
                        'e.g. Mafeteng access road, near the bridge',
                    )}
                />
            )}

            <div className="grid grid-cols-2 gap-3">
                <TextField
                    id="latitude"
                    label={t('Latitude')}
                    value={data.latitude}
                    onChange={(v) => setData('latitude', v)}
                    error={errors.latitude}
                    placeholder="-29.3167"
                />
                <TextField
                    id="longitude"
                    label={t('Longitude')}
                    value={data.longitude}
                    onChange={(v) => setData('longitude', v)}
                    error={errors.longitude}
                    placeholder="27.4833"
                />
            </div>

            <div className="flex flex-wrap items-center gap-2">
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={captureLocation}
                    disabled={locating}
                >
                    {locating ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                        <LocateFixed className="mr-2 h-4 w-4" />
                    )}
                    {locating ? t('Capturing…') : t('Use my location')}
                </Button>
                <span className="text-xs text-muted-foreground">
                    {t('Auto-capture coordinates from your device.')}
                </span>
            </div>
            {locError && <p className="text-sm text-destructive">{locError}</p>}

            {!isEdit && (
                <section className="col-span-full space-y-4 rounded-md border p-4">
                    <h3 className="font-semibold">
                        {t('Complainant acknowledgement — Appendix 3')}
                    </h3>
                    <label className="flex cursor-pointer items-start gap-3 text-sm">
                        <input
                            type="checkbox"
                            checked={data.complainant_acknowledged === '1'}
                            onChange={(event) =>
                                setData(
                                    'complainant_acknowledged',
                                    event.target.checked ? '1' : '0',
                                )
                            }
                            className="mt-1"
                        />
                        <span>
                            {t('The complainant confirms that the information above is true and correct to the best of their knowledge. The RD Officer has read or reviewed the statement with them.')}
                        </span>
                    </label>
                    {errors.complainant_acknowledged && (
                        <p className="text-sm text-destructive">
                            {errors.complainant_acknowledged}
                        </p>
                    )}
                    {!isAnonymous && (
                        <TextField
                            id="complainant_signature_name"
                            label={t('Complainant signature / typed name')}
                            value={data.complainant_signature_name}
                            onChange={(value) =>
                                setData('complainant_signature_name', value)
                            }
                            error={errors.complainant_signature_name}
                        />
                    )}
                    <TextField
                        id="complainant_signature_date"
                        label={t('Acknowledgement date')}
                        type="date"
                        value={data.complainant_signature_date}
                        onChange={(value) =>
                            setData('complainant_signature_date', value)
                        }
                        error={errors.complainant_signature_date}
                    />
                </section>
            )}

            {/* Evidence attachments. FileDropzone's existingPreviewUrl/
                onRemoveExisting props are single-file-only (per its own
                docblock), so they don't apply here in multiple mode — the
                already-uploaded list below is the only way to show and link
                to previously attached evidence in edit mode. */}
            <div className="col-span-full space-y-3">
                {canSave ? (
                    <FileDropzone
                        multiple
                        maxFiles={5}
                        maxSizeMB={20}
                        accept={{
                            'image/*': ['.png', '.jpg', '.jpeg'],
                            'video/*': ['.mp4', '.mov'],
                            'audio/*': ['.mp3', '.wav', '.m4a'],
                            'application/pdf': ['.pdf'],
                        }}
                        value={data.attachments}
                        onChange={(files) => setData('attachments', files)}
                        existingFiles={
                            isEdit
                                ? (grievance!.attachments ?? [])
                                      .filter(
                                          (a) =>
                                              !data.remove_attachment_ids.includes(
                                                  a.id,
                                              ),
                                      )
                                      .map((a) => ({
                                          id: a.id,
                                          url: a.url,
                                          name: a.file_name,
                                          isImage:
                                              a.mime_type.startsWith('image/'),
                                      }))
                                : []
                        }
                        onRemoveExistingFile={(id) =>
                            setData('remove_attachment_ids', [
                                ...data.remove_attachment_ids,
                                id as number,
                            ])
                        }
                        label={t('Evidence Attachments')}
                        helperText={t(
                            'Images, video, audio or PDF — up to 5 files, 20MB each.',
                        )}
                    />
                ) : (
                    <div className="space-y-2 rounded-md border p-3 text-sm">
                        <p className="font-medium">{t('Attached documents')}</p>
                        {(grievance?.attachments ?? []).length === 0 && (
                            <p className="text-muted-foreground">
                                {t('No documents attached.')}
                            </p>
                        )}
                        {(grievance?.attachments ?? []).map((attachment) => (
                            <a
                                key={attachment.id}
                                href={attachment.url}
                                target="_blank"
                                rel="noreferrer"
                                className="block text-primary underline"
                            >
                                {attachment.file_name}
                            </a>
                        ))}
                    </div>
                )}
                {errors.attachments && (
                    <p className="-mt-2 text-sm text-destructive">
                        {errors.attachments}
                    </p>
                )}
            </div>

            {isEdit && workflowActions.length > 0 && (
                <section className="col-span-full space-y-3 rounded-md border p-4">
                    <h2 className="font-semibold">
                        {t('Workflow history and documents')}
                    </h2>
                    {workflowActions.map((action) => (
                        <div key={action.id} className="border-t pt-3 text-sm">
                            <p className="font-medium">
                                {action.actor ?? t('Staff')} — {action.decision}
                                {action.from_step && ` · ${action.from_step}`}
                                {action.to_step && ` → ${action.to_step}`}
                            </p>
                            {action.reason && (
                                <p className="mt-1 whitespace-pre-wrap text-muted-foreground">
                                    {action.reason}
                                </p>
                            )}
                            <time className="text-xs text-muted-foreground">
                                {new Date(action.created_at).toLocaleString()}
                            </time>
                            {action.documents.length > 0 && (
                                <ul className="mt-2 list-inside list-disc">
                                    {action.documents.map((document) => (
                                        <li key={document.id}>
                                            <a
                                                href={document.download_url}
                                                className="text-primary underline"
                                            >
                                                {document.original_name}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    ))}
                </section>
            )}

            {isEdit && (
                <div className="col-span-full flex flex-wrap justify-end gap-2 border-t pt-4">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => window.history.back()}
                    >
                        {t('Back')}
                    </Button>
                    {canOperateWorkflow &&
                        workflowStep &&
                        [
                            'allocate_division',
                            'allocate_section',
                            'assign_officer',
                            'review',
                        ].includes(workflowStep.action_type) && (
                            <Button type="button" onClick={workflowAction}>
                                {t('Forward')}
                            </Button>
                        )}
                    {canOperateWorkflow && workflowStep?.rejection_action && (
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={workflowAction}
                        >
                            {t('Reject')}
                        </Button>
                    )}
                    {roles.some((role) =>
                        ['Helpdesk Officer', 'Content Editor'].includes(role),
                    ) &&
                        grievance!.assigned_officer_id === user?.id &&
                        grievance!.status === 'assigned_officer' && (
                            <Button type="button" onClick={startInvestigation}>
                                {t('Start investigation')}
                            </Button>
                        )}
                    {canOperateWorkflow &&
                        workflowStep?.action_type === 'prepare_resolution' && (
                            <Button
                                type="button"
                                disabled={processing}
                                onClick={resolve}
                            >
                                {t('Submit resolution for approval')}
                            </Button>
                        )}
                    {canOperateWorkflow &&
                        workflowStep?.action_type === 'final_approval' && (
                            <Button
                                type="button"
                                disabled={processing || !resolutionDraft}
                                onClick={workflowAction}
                            >
                                {t('Approve final resolution')}
                            </Button>
                        )}
                </div>
            )}
        </FormLayout>
    );
}
