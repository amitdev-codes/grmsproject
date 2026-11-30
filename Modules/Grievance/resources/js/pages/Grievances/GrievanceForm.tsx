import { FileDropzone } from '@/components/file-dropzone';
import { Select2Field, StatusField, TextField } from '@/components/form-fields';
import {CheckboxField} from '@/components/form-fields/checkbox-field';
import { FormSection } from '@/components/form-fields/form-section';
import { PhoneField } from '@/components/form-fields/phone-field';
import {RadioField} from '@/components/form-fields/radio-field';
import {SelectField} from '@/components/form-fields/select-field';
import { TextareaField } from '@/components/form-fields/textarea-field';
import { FormLayout } from '@/components/form-layout';
import { InfoItem } from '@/components/layout/info-item';
import { Panel } from '@/components/layout/panel';
import { RichTextEditor } from '@/components/rich-text-editor';
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTranslation } from '@/hooks/use-translation';
import { rules, validateForm } from '@/lib/validation';
import { statusLabel, statusVariant } from '@/types/grievance-status';
import { router, useForm, usePage } from '@inertiajs/react';
import { Download, FileWarning, LocateFixed, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { route } from 'ziggy-js';
import { WORKFLOW_FILE_ACCEPT } from '@modules/Grievance/constants/workflow';
import type {
    GrievanceFormProps,
    FormValues,
    InvestigationActivity,
    Option,
} from '@modules/Grievance/types/grievance';
import { hasWorkflowValue, isInvestigationActivity } from '@modules/Grievance/utils/workflow';

export default function Form({
                                 grievance = null,
                                 categories,
                                 channels,
                                 districts,
                                 divisions,
                                 sections,
                                 offices = [],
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
    const isWorkflowApprover =
        !!workflowStep &&
        ((workflowStep.approver_user_id !== null &&
                workflowStep.approver_user_id === user?.id) ||
            (workflowStep.approver_user_id === null &&
                !!workflowStep.role_name &&
                roles.includes(workflowStep.role_name)) ||
            (['prepare_resolution', 'investigation', 'acknowledge'].includes(workflowStep.action_type) &&
                grievance?.assigned_officer_id === user?.id));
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
    const assignmentAction = [...workflowActions].reverse().find((action) => action.data?.officer_id);
    const savedInvestigationActivities = workflowActions.flatMap((action) => {
        const activities = action.data?.investigation_activities;

        return Array.isArray(activities)
            ? activities.map((activity, index): InvestigationActivity & {
                saved_by: string | null;
                saved_at: string;
                key: string;
            } => ({
                ...(activity as InvestigationActivity),
                saved_by: action.actor,
                saved_at: action.created_at,
                key: `${action.id}-${index}`,
            }))
            : [];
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
        office_id: String(offices.find((office) => office.name === 'Consultant')?.id ?? ''),
        officer_role: '',
        investigation_activities: [],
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
            registration_outcome: caseValue('registration_outcome') || 'not_resolved',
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
            lodged_via: caseValue('lodged_via') || grievance?.channel?.code || '',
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
            assignment_date:
                caseValue('assignment_date') ||
                assignmentAction?.created_at.slice(0, 10) ||
                new Date().toISOString().slice(0, 10),
            investigation_outcome: caseValue('investigation_outcome'),
            resolution_description: caseValue('resolution_description'),
            not_resolved_reason: caseValue('not_resolved_reason'),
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

        const activityFiles = data.investigation_activities.flatMap(
            (activity) => activity.supporting_files ?? [],
        );
        let documentIndex = data.documents.length;
        const investigationActivities = data.investigation_activities.map(
            ({ supporting_files = [], ...activity }) => ({
                ...activity,
                document_indexes: supporting_files.map(() => documentIndex++),
            }),
        );

        router.post(
            route('grievances.workflow-action', grievance!.id),
            {
                decision: data.workflow_decision,
                division_id: data.division_id,
                section_id: data.section_id,
                office_id: data.office_id,
                officer_role: data.officer_role,
                officer_id: data.officer_id,
                resolution_html: data.resolution_html,
                reason: data.remarks,
                documents: [...data.documents, ...activityFiles],
                acknowledgement_document: data.acknowledgement_document,
                workflow_data: workflowPayload(),
                investigation_activities: investigationActivities,
            },
            requestOptions,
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
    const availableAssignmentOffices = workflowStep?.role_name === 'Communication Officer'
        ? offices.filter((office) => office.name === 'Consultant')
        : offices;
    const officeOptions = availableAssignmentOffices.map((office) => ({ value: String(office.id), label: office.name }));
    const officeUsers = officers.filter((officer) => String(officer.office_id ?? '') === data.office_id);
    const officerRoleOptions = [...new Set(officeUsers.flatMap((officer) => officer.roles))]
        .map((role) => ({ value: role, label: role }));
    const officeRoleUsers = officeUsers
        .filter((officer) => officer.roles.includes(data.officer_role))
        .map((officer) => ({ value: String(officer.id), label: officer.name }));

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

    /* ═════════════════════════════════════════════════════════════════════
     * REVIEW / WORKFLOW MODE (existing grievance)
     * ═════════════════════════════════════════════════════════════════════ */
    if (isEdit && grievance) {
        const canSubmitWorkflow = canOperateWorkflow && !!workflowStep;
        const actionType = workflowStep?.action_type ?? '';
        const isCommunicationOfficerStep =
            workflowStep?.role_name === 'Communication Officer';
        const isInitialAcknowledgement =
            actionType === 'acknowledge' ||
            (grievance.status === 'assigned_officer' &&
                actionType === 'prepare_resolution');
        const selectedWorkflowOutcome = actionType === 'investigation'
            ? data.workflow_data.investigation_outcome
            : actionType === 'assign_officer' && isCommunicationOfficerStep
                ? data.workflow_data.registration_outcome
                : '';
        const defaultDecisionLabel = (
            {
                final_approval: t('Approve and resolve'),
                informal_resolution: t('Resolve informally'),
                decision_approval: t('Approve decision'),
                closure: t('Notify and record outcome'),
                escalation: t('Record escalation and refer'),
                monitoring: t('Complete monitoring report'),
            } as Record<string, string>
        )[actionType];
        const decisionLabel = selectedWorkflowOutcome === 'resolved'
            ? t('Resolved — forward to final review')
            : selectedWorkflowOutcome === 'not_resolved'
                ? t(actionType === 'investigation' ? 'Not resolved — escalate to next level' : 'Not resolved — assign to Consultant')
                : defaultDecisionLabel ?? (workflowStep?.approval_action === 'resolve'
                ? t('Resolve and close grievance')
                : t('Forward to next workflow step'));

        const yesNo: Option[] = [
            { value: '1', label: t('Yes') },
            { value: '0', label: t('No') },
        ];
        const selectLabel = t('Select');
        const wd = data.workflow_data;

        const showInvestigationForm =
            canSubmitWorkflow &&
            ['prepare_resolution', 'investigation'].includes(actionType) &&
            (data.workflow_decision === 'approve' ||
                (actionType === 'investigation' &&
                    data.workflow_decision === 'record_finding'));
        const showInvestigationPanel =
            canSubmitWorkflow &&
            (showInvestigationForm || actionType === 'investigation');

        const updateActivity = (
            index: number,
            patch: Partial<InvestigationActivity>,
        ) =>
            setData(
                'investigation_activities',
                data.investigation_activities.map((item, activityIndex) =>
                    activityIndex === index ? { ...item, ...patch } : item,
                ),
            );
        const uploadedActivityFileCount = data.investigation_activities.reduce(
            (count, activity) => count + (activity.supporting_files?.length ?? 0),
            0,
        );
        const remainingActivityFileSlots = Math.max(
            0,
            10 - data.documents.length - uploadedActivityFileCount,
        );

        const strategyOptions: Option[] = [
            { value: 'meeting_with_complainant', label: t('Meeting(s) with complainant') },
            { value: 'internal_review', label: t('Internal review') },
            { value: 'review_available_material', label: t('Review of available materials/documents') },
            { value: 'investigation', label: t('Investigation / Site inspection') },
            { value: 'telephone_interview', label: t('Telephone interview(s) with complainant') },
            { value: 'interview_relevant_persons', label: t('Interview with relevant persons') },
            { value: 'other', label: t('Other') },
        ];
        const recommendationOptions: Option[] = [
            { value: 'written_verbal_apology', label: t('Written/verbal apology') },
            { value: 'explanation', label: t('Explanation') },
            { value: 'policy_procedure_review', label: t('Policy/procedure review') },
            { value: 'change_to_service', label: t('Change to service') },
            { value: 'staff_training', label: t('Staff training') },
            { value: 'other', label: t('Other') },
        ];
        const timeframeOptions: Option[] = [
            { value: 'standard', label: t('Standard (within 30 working days)') },
            { value: 'complex', label: t('Complex (more than 30 working days)') },
        ];

        const officeAssignmentFields = (
            <>
                <Select2Field
                    id="office_id"
                    required
                    label={t('Assign from office')}
                    value={data.office_id}
                    onChange={(value) =>
                        setData((current) => ({
                            ...current,
                            office_id: value,
                            officer_role: '',
                            officer_id: '',
                        }))
                    }
                    options={officeOptions}
                    placeholder={t('Select an office')}
                    error={errors.office_id}
                />
                <Select2Field
                    id="officer_role"
                    required
                    label={t('Consultant role')}
                    value={data.officer_role}
                    onChange={(value) =>
                        setData((current) => ({
                            ...current,
                            officer_role: value,
                            officer_id: '',
                        }))
                    }
                    options={officerRoleOptions}
                    placeholder={t('Select a role')}
                    error={errors.officer_role}
                />
                <Select2Field
                    id="officer_id"
                    required
                    label={t('Assign user')}
                    value={data.officer_id}
                    onChange={(value) => setData('officer_id', value)}
                    options={officeRoleUsers}
                    placeholder={t('Select a user')}
                    error={errors.officer_id}
                />
                {officeRoleUsers.length === 0 && (
                    <p
                        role="alert"
                        className="text-sm text-destructive sm:col-span-2"
                    >
                        {t(
                            'No active users with this office and role are available for assignment.',
                        )}
                    </p>
                )}
            </>
        );

        return (
            <FormLayout
                title={t('Review grievance')}
                description={t(
                    'Case :ref · original intake details are read-only.',
                    { ref: referenceNo },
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
                contentClassName="grid-cols-1"
            >
                <div className="col-span-full space-y-4">
                    {/* Header bar — not a card */}
                    <div className="flex flex-wrap items-center gap-2 border-b pb-3">
                        <div className="mr-auto min-w-0">
                            <p className="text-xs font-medium text-muted-foreground">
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
                        {grievance.category?.name_en && (
                            <Badge variant="secondary">
                                {grievance.category.name_en}
                            </Badge>
                        )}
                        {grievance.division?.name && (
                            <Badge variant="outline">
                                {grievance.division.name}
                            </Badge>
                        )}
                        {grievance.section?.name && (
                            <Badge variant="outline">
                                {grievance.section.name}
                            </Badge>
                        )}
                        <Badge
                            variant={
                                grievance.priority === 'high'
                                    ? 'destructive'
                                    : 'secondary'
                            }
                        >
                            {t(grievance.priority || 'normal')}
                        </Badge>
                    </div>

                    <Tabs
                        defaultValue={
                            actionType === 'investigation'
                                ? 'investigation'
                                : canSubmitWorkflow
                                  ? 'action'
                                  : 'overview'
                        }
                        className="w-full"
                    >
                        <TabsList className="h-auto w-full justify-start gap-1 overflow-x-auto rounded-md border bg-background p-1">
                            <TabsTrigger value="overview" className="shrink-0">
                                {t('Overview')}
                            </TabsTrigger>
                            <TabsTrigger value="documents" className="shrink-0">
                                {t('Documents')}
                            </TabsTrigger>
                            <TabsTrigger value="history" className="shrink-0">
                                {t('History')}
                            </TabsTrigger>
                            <TabsTrigger
                                value="investigation"
                                className="shrink-0"
                            >
                                {t('Investigation')}
                            </TabsTrigger>
                            <TabsTrigger value="action" className="shrink-0">
                                {t('Resolution & action')}
                            </TabsTrigger>
                        </TabsList>

                        {/* ───────────── OVERVIEW ───────────── */}
                        <TabsContent
                            value="overview"
                            className="mt-4 grid items-start gap-4 lg:grid-cols-2"
                        >
                            <Panel title={t('Original grievance')}>
                                <FormSection
                                    title={t('Original description')}
                                    columns={false}
                                >
                                    <p className="max-h-60 overflow-y-auto text-sm leading-relaxed whitespace-pre-wrap">
                                        {grievance.description}
                                    </p>
                                </FormSection>
                                <FormSection title={t('Complainant')}>
                                    <dl className="contents">
                                        <InfoItem label={t('Complainant')}>
                                            {grievance.is_anonymous
                                                ? t('Anonymous')
                                                : grievance.complainant_name}
                                        </InfoItem>
                                        <InfoItem label={t('Phone')}>
                                            {grievance.complainant_phone}
                                        </InfoItem>
                                        <InfoItem label={t('Email')}>
                                            {grievance.complainant_email}
                                        </InfoItem>
                                        <InfoItem
                                            label={t('Preferred contact')}
                                        >
                                            {grievance.preferred_contact_method}
                                        </InfoItem>
                                        <InfoItem label={t('Postal address')}>
                                            {grievance.complainant_address}
                                        </InfoItem>
                                        <InfoItem label={t('Postcode')}>
                                            {grievance.complainant_postcode}
                                        </InfoItem>
                                    </dl>
                                </FormSection>
                                <FormSection title={t('Incident')}>
                                    <dl className="contents">
                                        <InfoItem label={t('Incident date')}>
                                            {grievance.incident_date}
                                        </InfoItem>
                                        <InfoItem label={t('Channel')}>
                                            {grievance.channel?.name}
                                        </InfoItem>
                                        <InfoItem label={t('District')}>
                                            {grievance.district?.name}
                                        </InfoItem>
                                        <InfoItem label={t('Address')}>
                                            {grievance.location_description}
                                        </InfoItem>
                                        <InfoItem label={t('Latitude')}>
                                            {grievance.latitude != null
                                                ? String(grievance.latitude)
                                                : ''}
                                        </InfoItem>
                                        <InfoItem label={t('Longitude')}>
                                            {grievance.longitude != null
                                                ? String(grievance.longitude)
                                                : ''}
                                        </InfoItem>
                                        <InfoItem label={t('Received')}>
                                            {new Date(
                                                grievance.created_at,
                                            ).toLocaleString()}
                                        </InfoItem>
                                    </dl>
                                </FormSection>
                            </Panel>

                            <Panel title={t('Grievance intake details')}>
                                <dl className="grid gap-4 sm:grid-cols-2">
                                    <InfoItem
                                        label={t(
                                            'Informal resolution attempted',
                                        )}
                                    >
                                        {grievance.informal_resolution_attempted ==
                                        null
                                            ? ''
                                            : grievance.informal_resolution_attempted
                                              ? t('Yes')
                                              : t('No')}
                                    </InfoItem>
                                    <InfoItem
                                        label={t('Informal resolution details')}
                                    >
                                        {grievance.informal_resolution_details}
                                    </InfoItem>
                                    <InfoItem
                                        label={t('Previous grievance details')}
                                    >
                                        {grievance.previous_grievance_details}
                                    </InfoItem>
                                    <InfoItem
                                        label={t('Lodged with another agency')}
                                    >
                                        {grievance.lodged_with_other_agency ==
                                        null
                                            ? ''
                                            : grievance.lodged_with_other_agency
                                              ? t('Yes')
                                              : t('No')}
                                    </InfoItem>
                                    <InfoItem label={t('Other agency')}>
                                        {grievance.other_agency_name}
                                    </InfoItem>
                                    <InfoItem label={t('People involved')}>
                                        {grievance.people_involved}
                                    </InfoItem>
                                    <InfoItem
                                        label={t('Requested resolution')}
                                        wide
                                    >
                                        {grievance.requested_resolution}
                                    </InfoItem>
                                </dl>
                            </Panel>
                        </TabsContent>

                        {/* ───────────── DOCUMENTS ───────────── */}
                        <TabsContent value="documents" className="mt-4">
                            <Panel title={t('Original documents and evidence')}>
                                {(grievance.attachments ?? []).length === 0 ? (
                                    <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
                                        {t(
                                            'No original documents were attached.',
                                        )}
                                    </p>
                                ) : (
                                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                        {grievance.attachments.map(
                                            (attachment) => (
                                                <article
                                                    key={attachment.id}
                                                    className="overflow-hidden rounded-md border"
                                                >
                                                    <div className="flex items-center justify-between gap-3 p-3">
                                                        <div className="min-w-0">
                                                            <p className="truncate text-sm font-medium">
                                                                {
                                                                    attachment.file_name
                                                                }
                                                            </p>
                                                            <p className="text-xs text-muted-foreground">
                                                                {
                                                                    attachment.mime_type
                                                                }{' '}
                                                                ·{' '}
                                                                {(
                                                                    attachment.size /
                                                                    1024 /
                                                                    1024
                                                                ).toFixed(
                                                                    2,
                                                                )}{' '}
                                                                MB
                                                            </p>
                                                        </div>
                                                        <a
                                                            href={
                                                                attachment.url
                                                            }
                                                            download={
                                                                attachment.file_name
                                                            }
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
                                                            href={
                                                                attachment.url
                                                            }
                                                            target="_blank"
                                                            rel="noreferrer"
                                                        >
                                                            <img
                                                                src={
                                                                    attachment.url
                                                                }
                                                                alt={
                                                                    attachment.file_name
                                                                }
                                                                className="h-40 w-full bg-muted object-contain"
                                                            />
                                                        </a>
                                                    )}
                                                    {attachment.mime_type ===
                                                        'application/pdf' && (
                                                        <iframe
                                                            title={
                                                                attachment.file_name
                                                            }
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
                                            ),
                                        )}
                                    </div>
                                )}
                            </Panel>
                        </TabsContent>

                        {/* ───────────── HISTORY ───────────── */}
                        <TabsContent value="history" className="mt-4">
                            <Panel
                                title={t(
                                    'Workflow history and staff documents',
                                )}
                                description={
                                    workflowActions.some(
                                        (action) =>
                                            (action.documents ?? []).length > 0,
                                    )
                                        ? t(
                                              'Documents uploaded at previous workflow levels remain available to authorized officers.',
                                          )
                                        : undefined
                                }
                            >
                                {workflowActions.length > 0 ? (
                                    <Accordion
                                        type="multiple"
                                        className="space-y-2"
                                    >
                                        {workflowActions.map((action) => {
                                            const documents =
                                                action.documents ?? [];
                                            const stepLabel =
                                                action.from_step ||
                                                action.to_step;
                                            const activities = Array.isArray(
                                                action.data
                                                    ?.investigation_activities,
                                            )
                                                ? action.data.investigation_activities.filter(
                                                      isInvestigationActivity,
                                                  )
                                                : [];

                                            return (
                                                <AccordionItem
                                                    key={action.id}
                                                    value={String(action.id)}
                                                    className="rounded-md border px-3 last:border-b"
                                                >
                                                    <AccordionTrigger className="gap-3 py-3 text-left hover:no-underline">
                                                        <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-2">
                                                            <span className="min-w-0">
                                                                <span className="block truncate font-medium">
                                                                    {stepLabel ??
                                                                        t(
                                                                            'Workflow action',
                                                                        )}
                                                                </span>
                                                                <span className="text-xs text-muted-foreground">
                                                                    {action.actor ??
                                                                        t(
                                                                            'Staff',
                                                                        )}
                                                                    {' · '}
                                                                    {t(
                                                                        'Recorded',
                                                                    )}{' '}
                                                                    {new Date(
                                                                        action.created_at,
                                                                    ).toLocaleString()}
                                                                </span>
                                                            </span>
                                                            <Badge variant="outline">
                                                                {t(
                                                                    action.decision,
                                                                )}
                                                            </Badge>
                                                            {documents.length >
                                                                0 && (
                                                                <Badge variant="secondary">
                                                                    {
                                                                        documents.length
                                                                    }{' '}
                                                                    {t(
                                                                        documents.length ===
                                                                            1
                                                                            ? 'document'
                                                                            : 'documents',
                                                                    )}
                                                                </Badge>
                                                            )}
                                                        </span>
                                                    </AccordionTrigger>
                                                    <AccordionContent className="space-y-4 pb-3">
                                                        {action.from_step &&
                                                            action.to_step &&
                                                            action.to_step !==
                                                                action.from_step && (
                                                                <p className="text-sm">
                                                                    <span className="font-medium">
                                                                        {t(
                                                                            'Case handed over',
                                                                        )}
                                                                        :
                                                                    </span>{' '}
                                                                    {
                                                                        action.from_step
                                                                    }{' '}
                                                                    →{' '}
                                                                    {
                                                                        action.to_step
                                                                    }
                                                                </p>
                                                            )}
                                                        {hasWorkflowValue(
                                                            action.reason,
                                                        ) && (
                                                            <div>
                                                                <p className="mb-1 text-xs text-muted-foreground">
                                                                    {t(
                                                                        'Finding or handover notes',
                                                                    )}
                                                                </p>
                                                                <p className="text-sm whitespace-pre-wrap">
                                                                    {
                                                                        action.reason
                                                                    }
                                                                </p>
                                                            </div>
                                                        )}
                                                        {activities.length >
                                                            0 && (
                                                            <div>
                                                                <p className="mb-1 text-xs text-muted-foreground">
                                                                    {t(
                                                                        'Activity details',
                                                                    )}
                                                                </p>
                                                                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                                                    {activities.map(
                                                                        (
                                                                            activity,
                                                                            index,
                                                                        ) => (
                                                                            <article
                                                                                key={`${action.id}-activity-${index}`}
                                                                                className="space-y-1 rounded-md border p-3 text-sm"
                                                                            >
                                                                                <p className="text-xs text-muted-foreground">
                                                                                    <span className="font-medium">
                                                                                        {t(
                                                                                            'Activity recorded date',
                                                                                        )}

                                                                                        :
                                                                                    </span>{' '}
                                                                                    {
                                                                                        activity.date
                                                                                    }
                                                                                </p>
                                                                                <RichTextEditor
                                                                                    id={`workflow_activity_description_${action.id}_${index}`}
                                                                                    label={t(
                                                                                        'Activity description',
                                                                                    )}
                                                                                    value={
                                                                                        activity.description
                                                                                    }
                                                                                    onChange={() =>
                                                                                        undefined
                                                                                    }
                                                                                    disabled
                                                                                />
                                                                                {activity.persons_involved && (
                                                                                    <p>
                                                                                        <span className="font-medium">
                                                                                            {t(
                                                                                                'Persons involved',
                                                                                            )}

                                                                                            :
                                                                                        </span>{' '}
                                                                                        {
                                                                                            activity.persons_involved
                                                                                        }
                                                                                    </p>
                                                                                )}
                                                                                {activity.findings && (
                                                                                    <div>
                                                                                        <p className="mb-1 font-medium">
                                                                                            {t(
                                                                                                'Findings / observations',
                                                                                            )}

                                                                                            :
                                                                                        </p>
                                                                                        <RichTextEditor
                                                                                            id={`workflow_activity_findings_${action.id}_${index}`}
                                                                                            label={t(
                                                                                                'Findings / observations',
                                                                                            )}
                                                                                            value={
                                                                                                activity.findings
                                                                                            }
                                                                                            onChange={() =>
                                                                                                undefined
                                                                                            }
                                                                                            disabled
                                                                                        />
                                                                                    </div>
                                                                                )}
                                                                                {activity.supporting_documents?.map(
                                                                                    (
                                                                                        document,
                                                                                    ) => (
                                                                                        <a
                                                                                            key={
                                                                                                document.download_url
                                                                                            }
                                                                                            href={
                                                                                                document.download_url
                                                                                            }
                                                                                            target="_blank"
                                                                                            rel="noreferrer"
                                                                                            className="mr-3 inline-block text-primary underline"
                                                                                        >
                                                                                            {
                                                                                                document.original_name
                                                                                            }
                                                                                        </a>
                                                                                    ),
                                                                                )}
                                                                            </article>
                                                                        ),
                                                                    )}
                                                                </div>
                                                            </div>
                                                        )}
                                                        {documents.length >
                                                            0 && (
                                                            <div>
                                                                <p className="mb-2 text-xs text-muted-foreground">
                                                                    {t(
                                                                        'Staff documents',
                                                                    )}
                                                                </p>
                                                                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                                                                    {documents.map(
                                                                        (
                                                                            document,
                                                                        ) => (
                                                                            <a
                                                                                key={
                                                                                    document.id
                                                                                }
                                                                                href={
                                                                                    document.download_url
                                                                                }
                                                                                target="_blank"
                                                                                rel="noreferrer"
                                                                                className="flex min-w-0 items-center justify-between gap-3 rounded-md border p-3 hover:bg-muted/40"
                                                                            >
                                                                                <span className="min-w-0">
                                                                                    <span className="block truncate text-sm font-medium">
                                                                                        {
                                                                                            document.original_name
                                                                                        }
                                                                                    </span>
                                                                                    <span className="text-xs text-muted-foreground">
                                                                                        {document.document_type ===
                                                                                        'signed_appendix_three'
                                                                                            ? t(
                                                                                                  'Signed Appendix 3 acknowledgement',
                                                                                              )
                                                                                            : document.mime_type}
                                                                                    </span>
                                                                                </span>
                                                                                <span className="inline-flex shrink-0 items-center gap-1 text-xs text-primary">
                                                                                    <Download className="size-4" />
                                                                                    {t(
                                                                                        'Download',
                                                                                    )}
                                                                                </span>
                                                                            </a>
                                                                        ),
                                                                    )}
                                                                </div>
                                                            </div>
                                                        )}
                                                    </AccordionContent>
                                                </AccordionItem>
                                            );
                                        })}
                                    </Accordion>
                                ) : (
                                    <p className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
                                        {t(
                                            'No workflow actions or staff documents have been recorded yet.',
                                        )}
                                    </p>
                                )}
                            </Panel>
                        </TabsContent>

                        {/* ───────────── INVESTIGATION ───────────── */}
                        <TabsContent
                            value="investigation"
                            className="mt-4 space-y-4"
                        >
                            {!isCommunicationOfficerStep && (
                                <Panel
                                    title={t(
                                        'Level 1 acknowledgement and strategy',
                                    )}
                                >
                                    <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                        <InfoItem label={t('Reference Number')}>
                                            <span className="font-mono">
                                                {grievance.reference_no}
                                            </span>
                                        </InfoItem>
                                        <InfoItem label={t('Lodged via')}>
                                            {channels.find(
                                                (channel) =>
                                                    channel.code ===
                                                    caseValue('lodged_via'),
                                            )?.name || grievance.channel?.name}
                                        </InfoItem>
                                        <InfoItem
                                            label={t('Acknowledgement date')}
                                        >
                                            {caseValue('acknowledgement_date')}
                                        </InfoItem>
                                        <InfoItem
                                            label={t('Proposed timeframe')}
                                        >
                                            {caseValue('proposed_timeframe')}
                                        </InfoItem>
                                        <InfoItem
                                            label={t('Proposed due date')}
                                        >
                                            {caseValue(
                                                'proposed_resolution_due_date',
                                            )}
                                        </InfoItem>
                                        <InfoItem
                                            label={t('Sufficient information')}
                                        >
                                            {caseValue(
                                                'sufficient_information',
                                            ) === '1'
                                                ? t('Yes')
                                                : caseValue(
                                                        'sufficient_information',
                                                    ) === '0'
                                                  ? t('No')
                                                  : ''}
                                        </InfoItem>
                                        {caseValue('sufficient_information') ===
                                            '0' && (
                                            <>
                                                <InfoItem
                                                    label={t(
                                                        'Additional information required',
                                                    )}
                                                    wide
                                                >
                                                    {caseValue(
                                                        'additional_information_required',
                                                    )}
                                                </InfoItem>
                                                <InfoItem
                                                    label={t(
                                                        'Date complainant notified',
                                                    )}
                                                >
                                                    {caseValue(
                                                        'additional_information_requested_at',
                                                    )}
                                                </InfoItem>
                                            </>
                                        )}
                                        <InfoItem
                                            label={t('Investigation strategy')}
                                            wide
                                        >
                                            {caseValue('investigation_strategy')
                                                .split(',')
                                                .filter(Boolean)
                                                .map((strategy) =>
                                                    t(
                                                        strategy.replaceAll(
                                                            '_',
                                                            ' ',
                                                        ),
                                                    ).replace(/^./, (letter) =>
                                                        letter.toUpperCase(),
                                                    ),
                                                )
                                                .join(', ')}
                                        </InfoItem>
                                        {caseValue(
                                            'investigation_strategy_other',
                                        ) && (
                                            <InfoItem
                                                label={t('Other strategy')}
                                                wide
                                            >
                                                {caseValue(
                                                    'investigation_strategy_other',
                                                )}
                                            </InfoItem>
                                        )}
                                        {caseValue('investigation_stages') && (
                                            <InfoItem
                                                label={t(
                                                    'Key stages of investigation',
                                                )}
                                                wide
                                            >
                                                {caseValue(
                                                    'investigation_stages',
                                                )}
                                            </InfoItem>
                                        )}
                                    </dl>
                                </Panel>
                            )}

                            {savedInvestigationActivities.length > 0 && (
                                <Panel
                                    title={t(
                                        'Dated investigation activity history',
                                    )}
                                >
                                    <div className="divide-y">
                                        {savedInvestigationActivities.map(
                                            (activity) => (
                                                <article
                                                    key={activity.key}
                                                    className="space-y-1 py-3 text-sm first:pt-0 last:pb-0"
                                                >
                                                    <div className="flex flex-wrap justify-between gap-2">
                                                        <strong>
                                                            {activity.date}
                                                        </strong>
                                                        <span className="text-muted-foreground">
                                                            {activity.saved_by ||
                                                                t('Staff')}{' '}
                                                            ·{' '}
                                                            {new Date(
                                                                activity.saved_at,
                                                            ).toLocaleString()}
                                                        </span>
                                                    </div>
                                                    <RichTextEditor
                                                        id={`saved_activity_description_${activity.key}`}
                                                        label={t(
                                                            'Activity description',
                                                        )}
                                                        value={
                                                            activity.description
                                                        }
                                                        onChange={() =>
                                                            undefined
                                                        }
                                                        disabled
                                                    />
                                                    {activity.persons_involved && (
                                                        <p>
                                                            <span className="font-medium">
                                                                {t(
                                                                    'Persons involved',
                                                                )}
                                                                :{' '}
                                                            </span>
                                                            {
                                                                activity.persons_involved
                                                            }
                                                        </p>
                                                    )}
                                                    {activity.findings && (
                                                        <div>
                                                            <p className="mb-1 font-medium">
                                                                {t(
                                                                    'Findings / observations',
                                                                )}
                                                                :
                                                            </p>
                                                            <RichTextEditor
                                                                id={`saved_activity_findings_${activity.key}`}
                                                                label={t(
                                                                    'Findings / observations',
                                                                )}
                                                                value={
                                                                    activity.findings
                                                                }
                                                                onChange={() =>
                                                                    undefined
                                                                }
                                                                disabled
                                                            />
                                                        </div>
                                                    )}
                                                    {activity
                                                        .supporting_documents
                                                        ?.length ? (
                                                        <div>
                                                            <p className="mb-1 font-medium">
                                                                {t(
                                                                    'Supporting documents',
                                                                )}
                                                                :
                                                            </p>
                                                            {activity.supporting_documents.map(
                                                                (document) => (
                                                                    <a
                                                                        key={
                                                                            document.download_url
                                                                        }
                                                                        href={
                                                                            document.download_url
                                                                        }
                                                                        target="_blank"
                                                                        rel="noreferrer"
                                                                        className="mr-3 inline-block text-primary underline"
                                                                    >
                                                                        {
                                                                            document.original_name
                                                                        }
                                                                    </a>
                                                                ),
                                                            )}
                                                        </div>
                                                    ) : null}
                                                </article>
                                            ),
                                        )}
                                    </div>
                                </Panel>
                            )}

                            {showInvestigationPanel && (
                                <Panel
                                    title={
                                        actionType === 'investigation'
                                            ? t(
                                                  'Investigation details and outcome',
                                              )
                                            : t('Corrective action')
                                    }
                                >
                                    {actionType === 'investigation' &&
                                        showInvestigationForm && (
                                            <>
                                                <FormSection
                                                    title={t('Investigator')}
                                                >
                                                    <dl className="contents">
                                                        <InfoItem
                                                            label={t(
                                                                'Investigation officer',
                                                            )}
                                                        >
                                                            {
                                                                grievance
                                                                    .assigned_officer
                                                                    ?.name
                                                            }
                                                        </InfoItem>
                                                        <InfoItem
                                                            label={t(
                                                                'Designation',
                                                            )}
                                                        >
                                                            {
                                                                grievance
                                                                    .assigned_officer
                                                                    ?.designation
                                                            }
                                                        </InfoItem>
                                                    </dl>
                                                    <TextField
                                                        id="assignment_date"
                                                        type="date"
                                                        label={t(
                                                            'Assignment date',
                                                        )}
                                                        value={
                                                            wd.assignment_date
                                                        }
                                                        onChange={(value) =>
                                                            setWorkflowValue(
                                                                'assignment_date',
                                                                value,
                                                            )
                                                        }
                                                    />
                                                </FormSection>

                                                <FormSection
                                                    title={t(
                                                        'Key investigation activities',
                                                    )}
                                                    columns={false}
                                                    compact
                                                >
                                                    <div className="flex justify-end">
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() =>
                                                                setData(
                                                                    'investigation_activities',
                                                                    [
                                                                        ...data.investigation_activities,
                                                                        {
                                                                            description:
                                                                                '',
                                                                            date: new Date()
                                                                                .toISOString()
                                                                                .slice(
                                                                                    0,
                                                                                    10,
                                                                                ),
                                                                            persons_involved:
                                                                                '',
                                                                            findings:
                                                                                '',
                                                                            document_indexes:
                                                                                [],
                                                                            supporting_files:
                                                                                [],
                                                                        },
                                                                    ],
                                                                )
                                                            }
                                                        >
                                                            {t('Add activity')}
                                                        </Button>
                                                    </div>
                                                    {data.investigation_activities.map(
                                                        (activity, index) => (
                                                            <article
                                                                key={index}
                                                                className="grid gap-2 rounded-md bg-muted/30 p-2 sm:grid-cols-2"
                                                            >
                                                                <div className="col-span-full flex items-center justify-between">
                                                                    <span className="text-sm font-medium">
                                                                        {t(
                                                                            'Activity :number',
                                                                            {
                                                                                number:
                                                                                    index +
                                                                                    1,
                                                                            },
                                                                        )}
                                                                    </span>
                                                                    <Button
                                                                        type="button"
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        onClick={() =>
                                                                            setData(
                                                                                'investigation_activities',
                                                                                data.investigation_activities.filter(
                                                                                    (
                                                                                        _,
                                                                                        activityIndex,
                                                                                    ) =>
                                                                                        activityIndex !==
                                                                                        index,
                                                                                ),
                                                                            )
                                                                        }
                                                                    >
                                                                        {t(
                                                                            'Remove',
                                                                        )}
                                                                    </Button>
                                                                </div>
                                                                <TextField
                                                                    id={`activity_date_${index}`}
                                                                    type="date"
                                                                    label={t(
                                                                        'Activity date',
                                                                    )}
                                                                    value={
                                                                        activity.date
                                                                    }
                                                                    onChange={(
                                                                        value,
                                                                    ) =>
                                                                        updateActivity(
                                                                            index,
                                                                            {
                                                                                date: value,
                                                                            },
                                                                        )
                                                                    }
                                                                />
                                                                <TextField
                                                                    id={`activity_people_${index}`}
                                                                    label={t(
                                                                        'Person(s) involved',
                                                                    )}
                                                                    value={
                                                                        activity.persons_involved
                                                                    }
                                                                    onChange={(
                                                                        value,
                                                                    ) =>
                                                                        updateActivity(
                                                                            index,
                                                                            {
                                                                                persons_involved:
                                                                                    value,
                                                                            },
                                                                        )
                                                                    }
                                                                />
                                                                <div className="space-y-2 sm:col-span-2">
                                                                    <p className="text-sm font-medium">
                                                                        {t(
                                                                            'Activity description / findings / observations',
                                                                        )}
                                                                    </p>
                                                                    <RichTextEditor
                                                                        id={`activity_description_${index}`}
                                                                        label={t(
                                                                            'Activity description / findings / observations',
                                                                        )}
                                                                        value={
                                                                            activity.description
                                                                        }
                                                                        onChange={(
                                                                            value,
                                                                        ) =>
                                                                            updateActivity(
                                                                                index,
                                                                                {
                                                                                    description:
                                                                                        value,
                                                                                },
                                                                            )
                                                                        }
                                                                        error={
                                                                            errors[
                                                                                `investigation_activities.${index}.description`
                                                                            ]
                                                                        }
                                                                    />
                                                                </div>
                                                                <div className="col-span-full space-y-2">
                                                                    <FileDropzone
                                                                        multiple
                                                                        maxFiles={
                                                                            (activity
                                                                                .supporting_files
                                                                                ?.length ??
                                                                                0) +
                                                                            remainingActivityFileSlots
                                                                        }
                                                                        maxSizeMB={
                                                                            20
                                                                        }
                                                                        accept={
                                                                            WORKFLOW_FILE_ACCEPT
                                                                        }
                                                                        value={
                                                                            activity.supporting_files ??
                                                                            []
                                                                        }
                                                                        onChange={(
                                                                            files,
                                                                        ) =>
                                                                            updateActivity(
                                                                                index,
                                                                                {
                                                                                    supporting_files:
                                                                                        files,
                                                                                },
                                                                            )
                                                                        }
                                                                        label={t(
                                                                            'Supporting documents for this activity',
                                                                        )}
                                                                        helperText={t(
                                                                            'PDF, Word, spreadsheet, CSV, and image files; up to 10 files total across activities, 20 MB each.',
                                                                        )}
                                                                    />
                                                                </div>
                                                            </article>
                                                        ),
                                                    )}
                                                    {errors.documents && (
                                                        <p
                                                            role="alert"
                                                            className="text-sm text-destructive"
                                                        >
                                                            {errors.documents}
                                                        </p>
                                                    )}
                                                </FormSection>

                                                {data.workflow_decision ===
                                                    'approve' && (
                                                    <FormSection
                                                        title={t(
                                                            'Investigation outcome',
                                                        )}
                                                        columns={false}
                                                    >
                                                        <RadioField
                                                            legend={t(
                                                                'Investigation outcome',
                                                            )}
                                                            name="investigation_outcome"
                                                            value={
                                                                wd.investigation_outcome
                                                            }
                                                            onChange={(value) =>
                                                                setWorkflowValue(
                                                                    'investigation_outcome',
                                                                    value,
                                                                )
                                                            }
                                                            options={[
                                                                {
                                                                    value: 'resolved',
                                                                    label: t(
                                                                        'Resolved',
                                                                    ),
                                                                },
                                                                {
                                                                    value: 'not_resolved',
                                                                    label: t(
                                                                        'Not resolved — escalate to next workflow level',
                                                                    ),
                                                                },
                                                            ]}
                                                        />
                                                        {wd.investigation_outcome ===
                                                            'resolved' && (
                                                            <TextareaField
                                                                id="resolution_description"
                                                                label={t(
                                                                    'Resolution description',
                                                                )}
                                                                rows={4}
                                                                value={
                                                                    wd.resolution_description
                                                                }
                                                                onChange={(
                                                                    value,
                                                                ) =>
                                                                    setWorkflowValue(
                                                                        'resolution_description',
                                                                        value,
                                                                    )
                                                                }
                                                            />
                                                        )}
                                                        {wd.investigation_outcome ===
                                                            'not_resolved' && (
                                                            <TextareaField
                                                                id="not_resolved_reason"
                                                                label={t(
                                                                    'Reason for not resolving — this will be escalated',
                                                                )}
                                                                rows={4}
                                                                value={
                                                                    wd.not_resolved_reason
                                                                }
                                                                onChange={(
                                                                    value,
                                                                ) =>
                                                                    setWorkflowValue(
                                                                        'not_resolved_reason',
                                                                        value,
                                                                    )
                                                                }
                                                            />
                                                        )}
                                                    </FormSection>
                                                )}

                                                <FormSection
                                                    title={t('Recommendation')}
                                                >
                                                    <CheckboxField
                                                        legend={t(
                                                            'Recommendation (select all that apply)',
                                                        )}
                                                        options={
                                                            recommendationOptions
                                                        }
                                                        value={
                                                            wd.recommendations
                                                        }
                                                        onChange={(value) =>
                                                            setWorkflowValue(
                                                                'recommendations',
                                                                value,
                                                            )
                                                        }
                                                    />
                                                    {wd.recommendations
                                                        .split(',')
                                                        .includes('other') && (
                                                        <TextField
                                                            id="recommendation_other"
                                                            label={t(
                                                                'Specify other recommendation',
                                                            )}
                                                            value={
                                                                wd.recommendation_other
                                                            }
                                                            onChange={(value) =>
                                                                setWorkflowValue(
                                                                    'recommendation_other',
                                                                    value,
                                                                )
                                                            }
                                                        />
                                                    )}
                                                    <TextareaField
                                                        id="recommendation_description"
                                                        label={t(
                                                            'Description of recommendation',
                                                        )}
                                                        value={
                                                            wd.recommendation_description
                                                        }
                                                        onChange={(value) =>
                                                            setWorkflowValue(
                                                                'recommendation_description',
                                                                value,
                                                            )
                                                        }
                                                    />
                                                </FormSection>
                                            </>
                                        )}
                                </Panel>
                            )}

                            {!canSubmitWorkflow && (
                                <p className="rounded-md bg-muted/40 p-3 text-sm text-muted-foreground">
                                    {t(
                                        'Investigation details are available in this tab when this level is assigned to you.',
                                    )}
                                </p>
                            )}
                        </TabsContent>

                        {/* ───────────── ACTION ───────────── */}
                        <TabsContent value="action" className="mt-4">
                            <Panel
                                title={t(
                                    'Resolution, next action, and handover',
                                )}
                                description={
                                    workflowStep?.description ??
                                    t(
                                        'Choose what should happen next and add any supporting remarks or documents.',
                                    )
                                }
                            >
                                {page.props.errors?.workflow && (
                                    <p
                                        role="alert"
                                        className="text-sm text-destructive"
                                    >
                                        {page.props.errors.workflow}
                                    </p>
                                )}

                                {canSubmitWorkflow ? (
                                    <>
                                        {/* ── Dated finding ── */}
                                        {data.workflow_decision ===
                                            'record_finding' && (
                                            <FormSection
                                                title={t(
                                                    'Dated finding or action taken',
                                                )}
                                            >
                                                <div className="space-y-2">
                                                    <TextField
                                                        id="finding_date"
                                                        type="date"
                                                        label={t(
                                                            'Finding date',
                                                        )}
                                                        value={wd.finding_date}
                                                        onChange={(value) =>
                                                            setWorkflowValue(
                                                                'finding_date',
                                                                value,
                                                            )
                                                        }
                                                    />
                                                    {errors[
                                                        'workflow_data.finding_date'
                                                    ] && (
                                                        <p
                                                            role="alert"
                                                            className="text-sm text-destructive"
                                                        >
                                                            {
                                                                errors[
                                                                    'workflow_data.finding_date'
                                                                ]
                                                            }
                                                        </p>
                                                    )}
                                                </div>
                                                <TextareaField
                                                    id="finding"
                                                    label={t(
                                                        'Finding and notes',
                                                    )}
                                                    rows={5}
                                                    value={wd.finding}
                                                    onChange={(value) =>
                                                        setWorkflowValue(
                                                            'finding',
                                                            value,
                                                        )
                                                    }
                                                    error={
                                                        errors[
                                                            'workflow_data.finding'
                                                        ]
                                                    }
                                                />
                                            </FormSection>
                                        )}

                                        {/* ── Step-specific: allocate division / section ── */}
                                        {actionType === 'allocate_division' && (
                                            <FormSection
                                                title={t('Allocation')}
                                            >
                                                <Select2Field
                                                    id="division_id"
                                                    required
                                                    label={t(
                                                        'Forward to division',
                                                    )}
                                                    value={data.division_id}
                                                    onChange={(value) =>
                                                        setData(
                                                            'division_id',
                                                            value,
                                                        )
                                                    }
                                                    options={divisionOptions}
                                                    placeholder={t(
                                                        'Select a division',
                                                    )}
                                                    error={errors.division_id}
                                                />
                                            </FormSection>
                                        )}
                                        {actionType === 'allocate_section' && (
                                            <FormSection
                                                title={t('Allocation')}
                                            >
                                                <Select2Field
                                                    id="section_id"
                                                    required
                                                    label={t(
                                                        'Forward to section',
                                                    )}
                                                    value={data.section_id}
                                                    onChange={(value) =>
                                                        setData(
                                                            'section_id',
                                                            value,
                                                        )
                                                    }
                                                    options={sectionOptions}
                                                    placeholder={t(
                                                        'Select a section',
                                                    )}
                                                    error={errors.section_id}
                                                />
                                            </FormSection>
                                        )}

                                        {/* ── Step-specific: informal resolution ── */}
                                        {actionType === 'informal_resolution' &&
                                            data.workflow_decision ===
                                                'approve' && (
                                                <FormSection
                                                    title={t(
                                                        'Informal resolution and satisfaction',
                                                    )}
                                                    columns={false}
                                                >
                                                    <TextareaField
                                                        id="informal_outcome"
                                                        label={t(
                                                            'Informal resolution and satisfaction',
                                                        )}
                                                        required
                                                        value={
                                                            wd.informal_outcome
                                                        }
                                                        onChange={(value) =>
                                                            setWorkflowValue(
                                                                'informal_outcome',
                                                                value,
                                                            )
                                                        }
                                                    />
                                                </FormSection>
                                            )}

                                        {/* ── Step-specific: Communication Officer assignment ── */}
                                        {actionType === 'assign_officer' &&
                                            isCommunicationOfficerStep &&
                                            data.workflow_decision ===
                                                'approve' && (
                                                <>
                                                    {grievance.channel?.code ===
                                                        'web' && (
                                                        <FormSection
                                                            title={t(
                                                                'Web grievance submission',
                                                            )}
                                                        >
                                                            <dl className="contents">
                                                                <InfoItem
                                                                    label={t(
                                                                        'Reference Number',
                                                                    )}
                                                                >
                                                                    <span className="font-mono">
                                                                        {grievance.reference_no ||
                                                                            t(
                                                                                'Assigned during registration',
                                                                            )}
                                                                    </span>
                                                                </InfoItem>
                                                                <InfoItem
                                                                    label={t(
                                                                        'Channel',
                                                                    )}
                                                                >
                                                                    {
                                                                        grievance
                                                                            .channel
                                                                            ?.name
                                                                    }
                                                                </InfoItem>
                                                                <InfoItem
                                                                    label={t(
                                                                        'Complainant',
                                                                    )}
                                                                >
                                                                    {grievance.is_anonymous
                                                                        ? t(
                                                                              'Anonymous',
                                                                          )
                                                                        : grievance.complainant_name}
                                                                </InfoItem>
                                                                <InfoItem
                                                                    label={t(
                                                                        'Category',
                                                                    )}
                                                                >
                                                                    {
                                                                        grievance
                                                                            .category
                                                                            ?.name_en
                                                                    }
                                                                </InfoItem>
                                                                <InfoItem
                                                                    label={t(
                                                                        'Details provided during submission',
                                                                    )}
                                                                    wide
                                                                >
                                                                    {
                                                                        grievance.description
                                                                    }
                                                                </InfoItem>
                                                            </dl>
                                                        </FormSection>
                                                    )}

                                                    <FormSection
                                                        title={t(
                                                            'Registration and handover',
                                                        )}
                                                    >
                                                        <RadioField
                                                            legend={t(
                                                                'Was the grievance resolved at registration?',
                                                            )}
                                                            name="registration_outcome"
                                                            value={
                                                                wd.registration_outcome
                                                            }
                                                            onChange={(
                                                                value,
                                                            ) => {
                                                                setWorkflowValue(
                                                                    'registration_outcome',
                                                                    value,
                                                                );

                                                                if (
                                                                    value ===
                                                                    'not_resolved'
                                                                ) {
                                                                    setWorkflowValue(
                                                                        'resolution_description',
                                                                        '',
                                                                    );
                                                                }
                                                            }}
                                                            options={[
                                                                {
                                                                    value: 'resolved',
                                                                    label: t(
                                                                        'Resolved — send to final review',
                                                                    ),
                                                                },
                                                                {
                                                                    value: 'not_resolved',
                                                                    label: t(
                                                                        'Not resolved — assign to Consultant',
                                                                    ),
                                                                },
                                                            ]}
                                                        />
                                                        {wd.registration_outcome ===
                                                        'resolved' ? (
                                                            <TextareaField
                                                                id="resolution_description"
                                                                label={t(
                                                                    'Resolution description',
                                                                )}
                                                                value={
                                                                    wd.resolution_description
                                                                }
                                                                onChange={(
                                                                    value,
                                                                ) =>
                                                                    setWorkflowValue(
                                                                        'resolution_description',
                                                                        value,
                                                                    )
                                                                }
                                                            />
                                                        ) : (
                                                            officeAssignmentFields
                                                        )}
                                                        <TextField
                                                            id="case_received_at"
                                                            type="date"
                                                            label={t(
                                                                'Date received',
                                                            )}
                                                            value={
                                                                wd.case_received_at
                                                            }
                                                            onChange={(value) =>
                                                                setWorkflowValue(
                                                                    'case_received_at',
                                                                    value,
                                                                )
                                                            }
                                                        />
                                                        <SelectField
                                                            id="lodged_via"
                                                            label={t(
                                                                'Lodged via',
                                                            )}
                                                            placeholder={
                                                                selectLabel
                                                            }
                                                            value={
                                                                wd.lodged_via
                                                            }
                                                            onChange={(value) =>
                                                                setWorkflowValue(
                                                                    'lodged_via',
                                                                    value,
                                                                )
                                                            }
                                                            options={channels.map(
                                                                (channel) => ({
                                                                    value: channel.code,
                                                                    label: channel.name,
                                                                }),
                                                            )}
                                                        />
                                                        <SelectField
                                                            id="registered_on_register"
                                                            label={t(
                                                                'Registered in grievance register?',
                                                            )}
                                                            placeholder={
                                                                selectLabel
                                                            }
                                                            value={
                                                                wd.registered_on_register
                                                            }
                                                            onChange={(value) =>
                                                                setWorkflowValue(
                                                                    'registered_on_register',
                                                                    value,
                                                                )
                                                            }
                                                            options={yesNo}
                                                        />
                                                        {wd.registered_on_register ===
                                                            '0' && (
                                                            <TextField
                                                                id="registration_not_done_reason"
                                                                label={t(
                                                                    'Reason registration is incomplete',
                                                                )}
                                                                value={
                                                                    wd.registration_not_done_reason
                                                                }
                                                                onChange={(
                                                                    value,
                                                                ) =>
                                                                    setWorkflowValue(
                                                                        'registration_not_done_reason',
                                                                        value,
                                                                    )
                                                                }
                                                            />
                                                        )}
                                                    </FormSection>

                                                    <FormSection
                                                        title={t(
                                                            'Initial acknowledgement',
                                                        )}
                                                    >
                                                        <TextField
                                                            id="acknowledgement_date"
                                                            type="date"
                                                            label={t(
                                                                'Acknowledgement date',
                                                            )}
                                                            value={
                                                                wd.acknowledgement_date
                                                            }
                                                            onChange={(value) =>
                                                                setWorkflowValue(
                                                                    'acknowledgement_date',
                                                                    value,
                                                                )
                                                            }
                                                        />
                                                        <RadioField
                                                            legend={t(
                                                                'Proposed resolution timeframe',
                                                            )}
                                                            name="proposed_timeframe"
                                                            wide={false}
                                                            value={
                                                                wd.proposed_timeframe
                                                            }
                                                            onChange={(value) =>
                                                                setWorkflowValue(
                                                                    'proposed_timeframe',
                                                                    value,
                                                                )
                                                            }
                                                            options={
                                                                timeframeOptions
                                                            }
                                                        />
                                                        <TextField
                                                            id="proposed_resolution_due_date"
                                                            type="date"
                                                            label={t(
                                                                'Proposed due date',
                                                            )}
                                                            value={
                                                                wd.proposed_resolution_due_date
                                                            }
                                                            onChange={(value) =>
                                                                setWorkflowValue(
                                                                    'proposed_resolution_due_date',
                                                                    value,
                                                                )
                                                            }
                                                        />
                                                        <SelectField
                                                            id="sufficient_information"
                                                            label={t(
                                                                'Sufficient information provided?',
                                                            )}
                                                            placeholder={
                                                                selectLabel
                                                            }
                                                            value={
                                                                wd.sufficient_information
                                                            }
                                                            onChange={(value) =>
                                                                setWorkflowValue(
                                                                    'sufficient_information',
                                                                    value,
                                                                )
                                                            }
                                                            options={yesNo}
                                                        />
                                                        {wd.sufficient_information ===
                                                            '0' && (
                                                            <>
                                                                <TextareaField
                                                                    id="additional_information_required"
                                                                    label={t(
                                                                        'Additional information required',
                                                                    )}
                                                                    value={
                                                                        wd.additional_information_required
                                                                    }
                                                                    onChange={(
                                                                        value,
                                                                    ) =>
                                                                        setWorkflowValue(
                                                                            'additional_information_required',
                                                                            value,
                                                                        )
                                                                    }
                                                                />
                                                                <TextField
                                                                    id="additional_information_requested_at"
                                                                    type="date"
                                                                    label={t(
                                                                        'Date complainant notified',
                                                                    )}
                                                                    value={
                                                                        wd.additional_information_requested_at
                                                                    }
                                                                    onChange={(
                                                                        value,
                                                                    ) =>
                                                                        setWorkflowValue(
                                                                            'additional_information_requested_at',
                                                                            value,
                                                                        )
                                                                    }
                                                                />
                                                            </>
                                                        )}
                                                    </FormSection>

                                                    <FormSection
                                                        title={t(
                                                            'Investigation strategy',
                                                        )}
                                                    >
                                                        <CheckboxField
                                                            legend={t(
                                                                'Investigation strategy (select all that apply)',
                                                            )}
                                                            options={
                                                                strategyOptions
                                                            }
                                                            value={
                                                                wd.investigation_strategy
                                                            }
                                                            onChange={(value) =>
                                                                setWorkflowValue(
                                                                    'investigation_strategy',
                                                                    value,
                                                                )
                                                            }
                                                        />
                                                        {wd.investigation_strategy
                                                            .split(',')
                                                            .includes(
                                                                'other',
                                                            ) && (
                                                            <TextareaField
                                                                id="investigation_strategy_other"
                                                                label={t(
                                                                    'Other strategy',
                                                                )}
                                                                rows={2}
                                                                value={
                                                                    wd.investigation_strategy_other
                                                                }
                                                                onChange={(
                                                                    value,
                                                                ) =>
                                                                    setWorkflowValue(
                                                                        'investigation_strategy_other',
                                                                        value,
                                                                    )
                                                                }
                                                            />
                                                        )}
                                                    </FormSection>
                                                </>
                                            )}

                                        {/* ── Step-specific: assign officer (non-communication) ── */}
                                        {actionType === 'assign_officer' &&
                                            !isCommunicationOfficerStep && (
                                                <FormSection
                                                    title={t('Assign officer')}
                                                >
                                                    {officeAssignmentFields}
                                                </FormSection>
                                            )}

                                        {/* ── Step-specific: Helpdesk review (Appendix 4) ── */}
                                        {actionType === 'review' &&
                                            workflowStep?.role_name ===
                                                'Helpdesk Officer' &&
                                            data.workflow_decision ===
                                                'approve' && (
                                                <FormSection
                                                    title={t(
                                                        'Formal grievance registration — Appendix 4',
                                                    )}
                                                >
                                                    <TextField
                                                        id="case_received_at"
                                                        type="date"
                                                        label={t(
                                                            'Date received',
                                                        )}
                                                        value={
                                                            wd.case_received_at
                                                        }
                                                        onChange={(value) =>
                                                            setWorkflowValue(
                                                                'case_received_at',
                                                                value,
                                                            )
                                                        }
                                                    />
                                                    <SelectField
                                                        id="lodged_via"
                                                        label={t(
                                                            'Grievance lodged',
                                                        )}
                                                        placeholder={
                                                            selectLabel
                                                        }
                                                        value={wd.lodged_via}
                                                        onChange={(value) =>
                                                            setWorkflowValue(
                                                                'lodged_via',
                                                                value,
                                                            )
                                                        }
                                                        options={[
                                                            {
                                                                value: 'in_person',
                                                                label: t(
                                                                    'In person',
                                                                ),
                                                            },
                                                            {
                                                                value: 'in_writing',
                                                                label: t(
                                                                    'In writing',
                                                                ),
                                                            },
                                                            {
                                                                value: 'verbally',
                                                                label: t(
                                                                    'Verbally',
                                                                ),
                                                            },
                                                        ]}
                                                    />
                                                    <SelectField
                                                        id="registered_on_register"
                                                        label={t(
                                                            'Has the grievance been registered?',
                                                        )}
                                                        placeholder={
                                                            selectLabel
                                                        }
                                                        value={
                                                            wd.registered_on_register
                                                        }
                                                        onChange={(value) =>
                                                            setWorkflowValue(
                                                                'registered_on_register',
                                                                value,
                                                            )
                                                        }
                                                        options={yesNo}
                                                    />
                                                    {wd.registered_on_register ===
                                                        '0' && (
                                                        <TextField
                                                            id="registration_not_done_reason"
                                                            label={t(
                                                                'If no, why not?',
                                                            )}
                                                            value={
                                                                wd.registration_not_done_reason
                                                            }
                                                            onChange={(value) =>
                                                                setWorkflowValue(
                                                                    'registration_not_done_reason',
                                                                    value,
                                                                )
                                                            }
                                                        />
                                                    )}
                                                    <SelectField
                                                        id="grievance_type"
                                                        label={t(
                                                            'Type of grievance',
                                                        )}
                                                        placeholder={
                                                            selectLabel
                                                        }
                                                        value={
                                                            wd.grievance_type
                                                        }
                                                        onChange={(value) =>
                                                            setWorkflowValue(
                                                                'grievance_type',
                                                                value,
                                                            )
                                                        }
                                                        options={[
                                                            {
                                                                value: 'service_delivery',
                                                                label: t(
                                                                    'Service delivery',
                                                                ),
                                                            },
                                                            {
                                                                value: 'staff_conduct',
                                                                label: t(
                                                                    'Staff conduct',
                                                                ),
                                                            },
                                                        ]}
                                                    />
                                                    <SelectField
                                                        id="nature_of_grievance"
                                                        label={t(
                                                            'Nature of grievance',
                                                        )}
                                                        placeholder={
                                                            selectLabel
                                                        }
                                                        value={
                                                            wd.nature_of_grievance
                                                        }
                                                        onChange={(value) =>
                                                            setWorkflowValue(
                                                                'nature_of_grievance',
                                                                value,
                                                            )
                                                        }
                                                        options={[
                                                            {
                                                                value: 'administrative_decision',
                                                                label: t(
                                                                    'Administrative decision',
                                                                ),
                                                            },
                                                            {
                                                                value: 'policy_procedure_practice',
                                                                label: t(
                                                                    'Policy, procedure or practice',
                                                                ),
                                                            },
                                                            {
                                                                value: 'other',
                                                                label: t(
                                                                    'Other',
                                                                ),
                                                            },
                                                        ]}
                                                    />
                                                    {wd.nature_of_grievance ===
                                                        'other' && (
                                                        <TextField
                                                            id="nature_other"
                                                            label={t(
                                                                'Specify nature',
                                                            )}
                                                            value={
                                                                wd.nature_other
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
                                                        label={t(
                                                            'Relevant manager',
                                                        )}
                                                        value={
                                                            wd.relevant_manager
                                                        }
                                                        onChange={(value) =>
                                                            setWorkflowValue(
                                                                'relevant_manager',
                                                                value,
                                                            )
                                                        }
                                                    />
                                                    <SelectField
                                                        id="complainant_acknowledged"
                                                        label={t(
                                                            'Complainant reviewed the statement of truth?',
                                                        )}
                                                        placeholder={
                                                            selectLabel
                                                        }
                                                        value={
                                                            wd.complainant_acknowledged
                                                        }
                                                        onChange={(value) =>
                                                            setWorkflowValue(
                                                                'complainant_acknowledged',
                                                                value,
                                                            )
                                                        }
                                                        options={yesNo}
                                                        error={
                                                            errors[
                                                                'workflow_data.complainant_acknowledged'
                                                            ]
                                                        }
                                                    />
                                                    <SelectField
                                                        id="signature_available"
                                                        label={t(
                                                            'Is a complainant signature available?',
                                                        )}
                                                        placeholder={
                                                            selectLabel
                                                        }
                                                        value={
                                                            wd.signature_available
                                                        }
                                                        onChange={(value) =>
                                                            setWorkflowValue(
                                                                'signature_available',
                                                                value,
                                                            )
                                                        }
                                                        options={yesNo}
                                                        error={
                                                            errors[
                                                                'workflow_data.signature_available'
                                                            ]
                                                        }
                                                    />
                                                    {wd.signature_available ===
                                                    '1' ? (
                                                        <>
                                                            <TextField
                                                                id="complainant_signature_date"
                                                                type="date"
                                                                label={t(
                                                                    'Signature date',
                                                                )}
                                                                value={
                                                                    wd.complainant_signature_date
                                                                }
                                                                onChange={(
                                                                    value,
                                                                ) =>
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
                                                                    onChange={(
                                                                        event,
                                                                    ) =>
                                                                        setData(
                                                                            'acknowledgement_document',
                                                                            event
                                                                                .target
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
                                                    ) : wd.signature_available ===
                                                      '0' ? (
                                                        <TextField
                                                            id="signature_unavailable_reason"
                                                            label={t(
                                                                'Why is a signature unavailable?',
                                                            )}
                                                            value={
                                                                wd.signature_unavailable_reason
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
                                                </FormSection>
                                            )}

                                        {/* ── Step-specific: screen & allocate ── */}
                                        {actionType === 'screen_allocate' && (
                                            <>
                                                <FormSection
                                                    title={t('Allocation')}
                                                >
                                                    <Select2Field
                                                        id="division_id"
                                                        required
                                                        label={t(
                                                            'Allocate to division',
                                                        )}
                                                        value={data.division_id}
                                                        onChange={(value) =>
                                                            setData(
                                                                (current) => ({
                                                                    ...current,
                                                                    division_id:
                                                                        value,
                                                                    section_id:
                                                                        '',
                                                                    officer_id:
                                                                        '',
                                                                }),
                                                            )
                                                        }
                                                        options={
                                                            divisionOptions
                                                        }
                                                        placeholder={t(
                                                            'Select a division',
                                                        )}
                                                        error={
                                                            errors.division_id
                                                        }
                                                    />
                                                    <Select2Field
                                                        id="section_id"
                                                        required
                                                        label={t(
                                                            'Allocate to section',
                                                        )}
                                                        value={data.section_id}
                                                        onChange={(value) =>
                                                            setData(
                                                                (current) => ({
                                                                    ...current,
                                                                    section_id:
                                                                        value,
                                                                    officer_id:
                                                                        '',
                                                                }),
                                                            )
                                                        }
                                                        options={sectionOptions}
                                                        placeholder={t(
                                                            'Select a section',
                                                        )}
                                                        error={
                                                            errors.section_id
                                                        }
                                                    />
                                                    <Select2Field
                                                        id="officer_id"
                                                        required
                                                        label={t(
                                                            'Assign investigator',
                                                        )}
                                                        value={data.officer_id}
                                                        onChange={(value) =>
                                                            setData(
                                                                'officer_id',
                                                                value,
                                                            )
                                                        }
                                                        options={
                                                            investigatorOptions
                                                        }
                                                        placeholder={t(
                                                            'Select an investigator',
                                                        )}
                                                        error={
                                                            errors.officer_id
                                                        }
                                                    />
                                                    {investigatorOptions.length ===
                                                        0 && (
                                                        <p
                                                            role="alert"
                                                            className="text-sm text-destructive sm:col-span-2"
                                                        >
                                                            {t(
                                                                'No active Investigator is available for the selected division and section. Ask an administrator to assign an Investigator to this area.',
                                                            )}
                                                        </p>
                                                    )}
                                                </FormSection>

                                                <FormSection
                                                    title={t(
                                                        'Grievance allocation — Appendix 4',
                                                    )}
                                                >
                                                    <SelectField
                                                        id="is_appropriate_division_section"
                                                        label={t(
                                                            'Handled by the appropriate division/section?',
                                                        )}
                                                        placeholder={
                                                            selectLabel
                                                        }
                                                        value={
                                                            wd.is_appropriate_division_section
                                                        }
                                                        onChange={(value) =>
                                                            setWorkflowValue(
                                                                'is_appropriate_division_section',
                                                                value,
                                                            )
                                                        }
                                                        options={yesNo}
                                                    />
                                                    {wd.is_appropriate_division_section ===
                                                        '0' && (
                                                        <>
                                                            <SelectField
                                                                id="referred_to_appropriate_section"
                                                                label={t(
                                                                    'Referred to the appropriate section/region?',
                                                                )}
                                                                placeholder={
                                                                    selectLabel
                                                                }
                                                                value={
                                                                    wd.referred_to_appropriate_section
                                                                }
                                                                onChange={(
                                                                    value,
                                                                ) =>
                                                                    setWorkflowValue(
                                                                        'referred_to_appropriate_section',
                                                                        value,
                                                                    )
                                                                }
                                                                options={yesNo}
                                                            />
                                                            {wd.referred_to_appropriate_section ===
                                                            '1' ? (
                                                                <TextField
                                                                    id="section_referral_date"
                                                                    type="date"
                                                                    label={t(
                                                                        'Referral date',
                                                                    )}
                                                                    value={
                                                                        wd.section_referral_date
                                                                    }
                                                                    onChange={(
                                                                        value,
                                                                    ) =>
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
                                                                        wd.section_referral_reason
                                                                    }
                                                                    onChange={(
                                                                        value,
                                                                    ) =>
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
                                                        label={t(
                                                            'Allocation notes',
                                                        )}
                                                        value={
                                                            wd.allocation_notes
                                                        }
                                                        onChange={(value) =>
                                                            setWorkflowValue(
                                                                'allocation_notes',
                                                                value,
                                                            )
                                                        }
                                                    />
                                                </FormSection>

                                                <FormSection
                                                    title={t('Screening')}
                                                >
                                                    <SelectField
                                                        id="screen_severity"
                                                        label={t('Severity')}
                                                        placeholder={t(
                                                            'Select severity',
                                                        )}
                                                        value={wd.severity}
                                                        onChange={(value) =>
                                                            setWorkflowValue(
                                                                'severity',
                                                                value,
                                                            )
                                                        }
                                                        options={[
                                                            {
                                                                value: 'high',
                                                                label: t(
                                                                    'High',
                                                                ),
                                                            },
                                                            {
                                                                value: 'medium',
                                                                label: t(
                                                                    'Medium',
                                                                ),
                                                            },
                                                            {
                                                                value: 'low',
                                                                label: t('Low'),
                                                            },
                                                        ]}
                                                    />
                                                    <SelectField
                                                        id="repeat_case"
                                                        label={t(
                                                            'Repeat grievance?',
                                                        )}
                                                        placeholder={
                                                            selectLabel
                                                        }
                                                        value={wd.repeat_case}
                                                        onChange={(value) =>
                                                            setWorkflowValue(
                                                                'repeat_case',
                                                                value,
                                                            )
                                                        }
                                                        options={yesNo}
                                                    />
                                                    <TextareaField
                                                        id="requested_remedy"
                                                        label={t(
                                                            'Requested remedy',
                                                        )}
                                                        value={
                                                            wd.requested_remedy
                                                        }
                                                        onChange={(value) =>
                                                            setWorkflowValue(
                                                                'requested_remedy',
                                                                value,
                                                            )
                                                        }
                                                    />
                                                </FormSection>
                                            </>
                                        )}

                                        {/* ── Step-specific: initial acknowledgement ── */}
                                        {actionType === 'acknowledge' &&
                                            ['approve', 'acknowledge'].includes(
                                                data.workflow_decision,
                                            ) && (
                                                <FormSection
                                                    title={t(
                                                        'Acknowledgement and timeframe — Appendix 4',
                                                    )}
                                                >
                                                    <TextField
                                                        id="acknowledgement_date"
                                                        type="date"
                                                        label={t(
                                                            'Acknowledgement date',
                                                        )}
                                                        value={
                                                            wd.acknowledgement_date
                                                        }
                                                        onChange={(value) =>
                                                            setWorkflowValue(
                                                                'acknowledgement_date',
                                                                value,
                                                            )
                                                        }
                                                    />
                                                    <SelectField
                                                        id="proposed_timeframe"
                                                        label={t(
                                                            'Proposed timeframe',
                                                        )}
                                                        placeholder={
                                                            selectLabel
                                                        }
                                                        value={
                                                            wd.proposed_timeframe
                                                        }
                                                        onChange={(value) =>
                                                            setWorkflowValue(
                                                                'proposed_timeframe',
                                                                value,
                                                            )
                                                        }
                                                        options={[
                                                            {
                                                                value: 'standard',
                                                                label: t(
                                                                    'Standard — within 30 working days',
                                                                ),
                                                            },
                                                            {
                                                                value: 'complex',
                                                                label: t(
                                                                    'Complex — more than 30 working days',
                                                                ),
                                                            },
                                                        ]}
                                                    />
                                                    <TextField
                                                        id="proposed_resolution_due_date"
                                                        type="date"
                                                        label={t(
                                                            'Proposed due date',
                                                        )}
                                                        value={
                                                            wd.proposed_resolution_due_date
                                                        }
                                                        onChange={(value) =>
                                                            setWorkflowValue(
                                                                'proposed_resolution_due_date',
                                                                value,
                                                            )
                                                        }
                                                    />
                                                    <SelectField
                                                        id="sufficient_information"
                                                        label={t(
                                                            'Sufficient information to investigate?',
                                                        )}
                                                        placeholder={
                                                            selectLabel
                                                        }
                                                        value={
                                                            wd.sufficient_information
                                                        }
                                                        onChange={(value) =>
                                                            setWorkflowValue(
                                                                'sufficient_information',
                                                                value,
                                                            )
                                                        }
                                                        options={yesNo}
                                                    />
                                                    {wd.sufficient_information ===
                                                        '0' && (
                                                        <>
                                                            <TextField
                                                                id="additional_information_required"
                                                                label={t(
                                                                    'Additional information required',
                                                                )}
                                                                value={
                                                                    wd.additional_information_required
                                                                }
                                                                onChange={(
                                                                    value,
                                                                ) =>
                                                                    setWorkflowValue(
                                                                        'additional_information_required',
                                                                        value,
                                                                    )
                                                                }
                                                            />
                                                            <TextField
                                                                id="additional_information_requested_at"
                                                                type="date"
                                                                label={t(
                                                                    'Date complainant notified',
                                                                )}
                                                                value={
                                                                    wd.additional_information_requested_at
                                                                }
                                                                onChange={(
                                                                    value,
                                                                ) =>
                                                                    setWorkflowValue(
                                                                        'additional_information_requested_at',
                                                                        value,
                                                                    )
                                                                }
                                                            />
                                                        </>
                                                    )}
                                                </FormSection>
                                            )}

                                        {/* ── Resolution draft: editor ── */}
                                        {actionType ===
                                            'prepare_resolution' && (
                                            <FormSection
                                                title={t(
                                                    'Proposed resolution draft',
                                                )}
                                                columns={false}
                                            >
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
                                            </FormSection>
                                        )}

                                        {/* ── Resolution draft: read-only preview + approval-stage forms ── */}
                                        {[
                                            'final_approval',
                                            'decision_approval',
                                            'closure',
                                            'escalation',
                                            'monitoring',
                                        ].includes(actionType) && (
                                            <>
                                                <FormSection
                                                    title={t(
                                                        'Resolution draft submitted for approval',
                                                    )}
                                                    columns={false}
                                                >
                                                    {resolutionDraft ? (
                                                        <RichTextEditor
                                                            id="resolution_draft_preview"
                                                            label={t(
                                                                'Resolution draft submitted for approval',
                                                            )}
                                                            value={
                                                                resolutionDraft.resolution_text
                                                            }
                                                            onChange={() =>
                                                                undefined
                                                            }
                                                            disabled
                                                        />
                                                    ) : (
                                                        <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
                                                            {t(
                                                                'No resolution draft has been submitted yet.',
                                                            )}
                                                        </p>
                                                    )}
                                                </FormSection>

                                                {actionType ===
                                                    'decision_approval' && (
                                                    <FormSection
                                                        title={t(
                                                            'Approval form — Appendix 4',
                                                        )}
                                                    >
                                                        <SelectField
                                                            id="approval_status"
                                                            label={t(
                                                                'Approval',
                                                            )}
                                                            placeholder={
                                                                selectLabel
                                                            }
                                                            value={
                                                                wd.approval_status
                                                            }
                                                            onChange={(
                                                                approvalStatus,
                                                            ) =>
                                                                setData(
                                                                    (
                                                                        current,
                                                                    ) => ({
                                                                        ...current,
                                                                        workflow_data:
                                                                            {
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
                                                                    }),
                                                                )
                                                            }
                                                            options={yesNo}
                                                        />
                                                        {wd.approval_status ===
                                                            '0' && (
                                                            <TextField
                                                                id="approval_not_approved_reason"
                                                                label={t(
                                                                    'If no, why?',
                                                                )}
                                                                value={
                                                                    wd.approval_not_approved_reason
                                                                }
                                                                onChange={(
                                                                    value,
                                                                ) =>
                                                                    setWorkflowValue(
                                                                        'approval_not_approved_reason',
                                                                        value,
                                                                    )
                                                                }
                                                            />
                                                        )}
                                                        <TextareaField
                                                            id="approval_decision"
                                                            label={t(
                                                                'Decision',
                                                            )}
                                                            value={
                                                                wd.approval_decision
                                                            }
                                                            onChange={(value) =>
                                                                setWorkflowValue(
                                                                    'approval_decision',
                                                                    value,
                                                                )
                                                            }
                                                        />
                                                    </FormSection>
                                                )}

                                                {actionType === 'closure' &&
                                                    data.workflow_decision ===
                                                        'approve' && (
                                                        <FormSection
                                                            title={t(
                                                                'Outcome and satisfaction',
                                                            )}
                                                        >
                                                            <SelectField
                                                                id="acceptance"
                                                                required
                                                                label={t(
                                                                    'Remedy accepted and verified?',
                                                                )}
                                                                placeholder={
                                                                    selectLabel
                                                                }
                                                                value={
                                                                    wd.acceptance
                                                                }
                                                                onChange={(
                                                                    value,
                                                                ) =>
                                                                    setWorkflowValue(
                                                                        'acceptance',
                                                                        value,
                                                                    )
                                                                }
                                                                options={yesNo}
                                                            />
                                                            <SelectField
                                                                id="satisfaction_rating"
                                                                required
                                                                label={t(
                                                                    'Satisfaction rating',
                                                                )}
                                                                placeholder={t(
                                                                    'Select rating',
                                                                )}
                                                                value={
                                                                    wd.satisfaction_rating
                                                                }
                                                                onChange={(
                                                                    value,
                                                                ) =>
                                                                    setWorkflowValue(
                                                                        'satisfaction_rating',
                                                                        value,
                                                                    )
                                                                }
                                                                options={[
                                                                    1, 2, 3, 4,
                                                                    5,
                                                                ].map(
                                                                    (
                                                                        rating,
                                                                    ) => ({
                                                                        value: String(
                                                                            rating,
                                                                        ),
                                                                        label: String(
                                                                            rating,
                                                                        ),
                                                                    }),
                                                                )}
                                                            />
                                                            <TextField
                                                                id="decision_communicated_at"
                                                                type="date"
                                                                label={t(
                                                                    'Date decision communicated',
                                                                )}
                                                                value={
                                                                    wd.decision_communicated_at
                                                                }
                                                                onChange={(
                                                                    value,
                                                                ) =>
                                                                    setWorkflowValue(
                                                                        'decision_communicated_at',
                                                                        value,
                                                                    )
                                                                }
                                                            />
                                                            <SelectField
                                                                id="complainant_satisfied"
                                                                label={t(
                                                                    'Was the complainant satisfied with the outcome?',
                                                                )}
                                                                placeholder={
                                                                    selectLabel
                                                                }
                                                                value={
                                                                    wd.complainant_satisfied
                                                                }
                                                                onChange={(
                                                                    value,
                                                                ) =>
                                                                    setWorkflowValue(
                                                                        'complainant_satisfied',
                                                                        value,
                                                                    )
                                                                }
                                                                options={yesNo}
                                                            />
                                                            {(wd.complainant_satisfied ===
                                                                '0' ||
                                                                wd.acceptance ===
                                                                    '0') && (
                                                                <SelectField
                                                                    id="external_review_advised"
                                                                    label={t(
                                                                        'Was the complainant notified of the right to external review?',
                                                                    )}
                                                                    placeholder={
                                                                        selectLabel
                                                                    }
                                                                    value={
                                                                        wd.external_review_advised
                                                                    }
                                                                    onChange={(
                                                                        value,
                                                                    ) =>
                                                                        setWorkflowValue(
                                                                            'external_review_advised',
                                                                            value,
                                                                        )
                                                                    }
                                                                    options={
                                                                        yesNo
                                                                    }
                                                                />
                                                            )}
                                                        </FormSection>
                                                    )}

                                                {actionType === 'escalation' &&
                                                    data.workflow_decision ===
                                                        'approve' && (
                                                        <FormSection
                                                            title={t(
                                                                'External review',
                                                            )}
                                                        >
                                                            <SelectField
                                                                id="external_review_requested"
                                                                label={t(
                                                                    'Does the complainant request an external review?',
                                                                )}
                                                                placeholder={
                                                                    selectLabel
                                                                }
                                                                value={
                                                                    wd.external_review_requested
                                                                }
                                                                onChange={(
                                                                    value,
                                                                ) =>
                                                                    setWorkflowValue(
                                                                        'external_review_requested',
                                                                        value,
                                                                    )
                                                                }
                                                                options={yesNo}
                                                            />
                                                            {wd.external_review_requested ===
                                                                '1' && (
                                                                <>
                                                                    <TextField
                                                                        id="referral_authority"
                                                                        required
                                                                        label={t(
                                                                            'Referral authority',
                                                                        )}
                                                                        value={
                                                                            wd.referral_authority
                                                                        }
                                                                        onChange={(
                                                                            value,
                                                                        ) =>
                                                                            setWorkflowValue(
                                                                                'referral_authority',
                                                                                value,
                                                                            )
                                                                        }
                                                                    />
                                                                    <TextField
                                                                        id="referral_date"
                                                                        required
                                                                        type="date"
                                                                        label={t(
                                                                            'Referral date',
                                                                        )}
                                                                        value={
                                                                            wd.referral_date
                                                                        }
                                                                        onChange={(
                                                                            value,
                                                                        ) =>
                                                                            setWorkflowValue(
                                                                                'referral_date',
                                                                                value,
                                                                            )
                                                                        }
                                                                    />
                                                                </>
                                                            )}
                                                        </FormSection>
                                                    )}

                                                {actionType === 'monitoring' &&
                                                    data.workflow_decision ===
                                                        'approve' && (
                                                        <FormSection
                                                            title={t(
                                                                'Monitoring and reporting',
                                                            )}
                                                        >
                                                            <TextareaField
                                                                id="monitoring_notes"
                                                                required
                                                                rows={4}
                                                                label={t(
                                                                    'Monitoring and reporting notes',
                                                                )}
                                                                value={
                                                                    wd.monitoring_notes
                                                                }
                                                                onChange={(
                                                                    value,
                                                                ) =>
                                                                    setWorkflowValue(
                                                                        'monitoring_notes',
                                                                        value,
                                                                    )
                                                                }
                                                            />
                                                            <SelectField
                                                                id="register_updated"
                                                                label={t(
                                                                    'Has the Grievance Register been updated?',
                                                                )}
                                                                placeholder={
                                                                    selectLabel
                                                                }
                                                                value={
                                                                    wd.register_updated
                                                                }
                                                                onChange={(
                                                                    value,
                                                                ) =>
                                                                    setWorkflowValue(
                                                                        'register_updated',
                                                                        value,
                                                                    )
                                                                }
                                                                options={yesNo}
                                                            />
                                                            {wd.register_updated ===
                                                                '0' && (
                                                                <TextField
                                                                    id="register_update_reason"
                                                                    label={t(
                                                                        'If no, why not?',
                                                                    )}
                                                                    value={
                                                                        wd.register_update_reason
                                                                    }
                                                                    onChange={(
                                                                        value,
                                                                    ) =>
                                                                        setWorkflowValue(
                                                                            'register_update_reason',
                                                                            value,
                                                                        )
                                                                    }
                                                                />
                                                            )}
                                                            <TextareaField
                                                                id="register_notes"
                                                                label={t(
                                                                    'Help Desk notes',
                                                                )}
                                                                value={
                                                                    wd.register_notes
                                                                }
                                                                onChange={(
                                                                    value,
                                                                ) =>
                                                                    setWorkflowValue(
                                                                        'register_notes',
                                                                        value,
                                                                    )
                                                                }
                                                            />
                                                        </FormSection>
                                                    )}
                                            </>
                                        )}

                                        {/* ── Remarks ── */}
                                        <FormSection
                                            title={t('Remarks')}
                                            columns={false}
                                        >
                                            <TextareaField
                                                id="remarks"
                                                label={t('Remarks')}
                                                rows={5}
                                                maxLength={5000}
                                                required={
                                                    data.workflow_decision ===
                                                    'reject'
                                                }
                                                value={data.remarks}
                                                onChange={(value) =>
                                                    setData('remarks', value)
                                                }
                                                placeholder={
                                                    data.workflow_decision ===
                                                    'reject'
                                                        ? t(
                                                              'Explain why this grievance is being rejected or returned.',
                                                          )
                                                        : t(
                                                              'Add your review, handover, or investigation remarks.',
                                                          )
                                                }
                                                error={errors.remarks}
                                            />
                                        </FormSection>

                                        {/* ── Supporting documents (investigation uploads live in its own tab) ── */}
                                        {actionType !== 'investigation' && (
                                            <FormSection
                                                title={t(
                                                    'Supporting documents',
                                                )}
                                                columns={false}
                                            >
                                                <FileDropzone
                                                    multiple
                                                    maxFiles={10}
                                                    maxSizeMB={20}
                                                    accept={
                                                        WORKFLOW_FILE_ACCEPT
                                                    }
                                                    value={data.documents}
                                                    onChange={(files) =>
                                                        setData(
                                                            'documents',
                                                            files,
                                                        )
                                                    }
                                                    label={t(
                                                        'Supporting documents',
                                                    )}
                                                    helperText={t(
                                                        'Up to ten private files, 20 MB each. Files are added to this workflow step and remain visible to authorized officers.',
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
                                            </FormSection>
                                        )}

                                        {/* ── Next action ── */}
                                        <FormSection
                                            title={t('Next action')}
                                            columns={false}
                                        >
                                            <div className="space-y-1.5">
                                                <label
                                                    htmlFor="workflow_decision"
                                                    className="sr-only"
                                                >
                                                    {t('Next action')}
                                                </label>
                                                <select
                                                    id="workflow_decision"
                                                    value={
                                                        data.workflow_decision
                                                    }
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
                                                        {t(
                                                            'Save dated finding and remain at this level',
                                                        )}
                                                    </option>
                                                    <option value="reject">
                                                        {actionType ===
                                                        'informal_resolution'
                                                            ? t(
                                                                  'Not resolved informally — proceed to formal submission',
                                                              )
                                                            : actionType ===
                                                                'decision_approval'
                                                              ? t(
                                                                    'Decision not accepted — escalate',
                                                                )
                                                              : actionType ===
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
                                        </FormSection>

                                        {/* ── Sticky action bar ── */}
                                        <div className="sticky bottom-0 z-10 -mx-4 -mb-4 flex flex-wrap justify-end gap-2 border-t bg-background/95 px-4 py-3 backdrop-blur">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={() =>
                                                    window.history.back()
                                                }
                                            >
                                                {t('Cancel')}
                                            </Button>
                                            <Button
                                                type="button"
                                                disabled={
                                                    processing ||
                                                    workflowSubmitting
                                                }
                                                onClick={workflowAction}
                                            >
                                                {processing ||
                                                workflowSubmitting
                                                    ? t('Submitting…')
                                                    : data.workflow_decision ===
                                                        'record_finding'
                                                      ? t(
                                                            'Save investigation finding',
                                                        )
                                                      : t(
                                                            'Submit workflow action',
                                                        )}
                                            </Button>
                                        </div>
                                    </>
                                ) : (
                                    <p className="rounded-md bg-muted/40 p-3 text-sm text-muted-foreground">
                                        {t(
                                            'This grievance is waiting for the authorized workflow officer. You can review the case details and documents in the other tabs.',
                                        )}
                                    </p>
                                )}
                            </Panel>
                        </TabsContent>
                    </Tabs>
                </div>
            </FormLayout>
        );
    }

    /* ═════════════════════════════════════════════════════════════════════
     * REGISTER MODE (new grievance)
     * ═════════════════════════════════════════════════════════════════════ */
    const yesNoOptions: Option[] = [
        { value: '1', label: t('Yes') },
        { value: '0', label: t('No') },
    ];

    return (
        <FormLayout
            title={t('Register Grievance')}
            description={t(
                'Register a new grievance on behalf of a complainant.',
            )}
            breadcrumbs={[
                {
                    label: t('Grievances'),
                    icon: FileWarning,
                    href: route('grievances.index'),
                },
                { label: t('Register Grievance') },
            ]}
            onSubmit={submit}
            processing={processing}
            submitLabel={t('Register Grievance')}
        >
            <StatusField
                id="is_anonymous"
                label={t('Anonymous Submission')}
                value={data.is_anonymous}
                onChange={(v) => setData('is_anonymous', v)}
                error={errors.is_anonymous}
                activeLabel={t('Anonymous')}
                inactiveLabel={t('Named')}
            />

            {!isAnonymous && (
                <Panel
                    title={t('Complainant details — Appendix 3')}
                    className="col-span-full"
                >
                    <div className="grid gap-4 sm:grid-cols-2">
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
                        <SelectField
                            id="preferred_contact_method"
                            label={t('Preferred contact method')}
                            placeholder={t('Select')}
                            value={data.preferred_contact_method}
                            onChange={(value) =>
                                setData('preferred_contact_method', value)
                            }
                            options={[
                                { value: 'mobile', label: t('Mobile') },
                                { value: 'phone', label: t('Phone') },
                                { value: 'letter', label: t('Letter') },
                                { value: 'email', label: t('Email') },
                            ]}
                        />
                    </div>
                </Panel>
            )}

            <Panel
                title={t('Incident and resolution — Appendix 3')}
                className="col-span-full"
            >
                <div className="grid gap-4 sm:grid-cols-2">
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
                    <SelectField
                        id="informal_resolution_attempted"
                        label={t('Have you tried to resolve this informally?')}
                        placeholder={t('Select')}
                        value={data.informal_resolution_attempted}
                        onChange={(value) =>
                            setData('informal_resolution_attempted', value)
                        }
                        options={yesNoOptions}
                    />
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
                    <SelectField
                        id="is_previously_lodged"
                        label={t(
                            'Have you previously lodged a grievance about this matter?',
                        )}
                        placeholder={t('Select')}
                        value={data.is_previously_lodged}
                        onChange={(value) =>
                            setData('is_previously_lodged', value)
                        }
                        options={yesNoOptions}
                    />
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
                    <SelectField
                        id="lodged_with_other_agency"
                        label={t('Have you lodged this with another agency?')}
                        placeholder={t('Select')}
                        value={data.lodged_with_other_agency}
                        onChange={(value) =>
                            setData('lodged_with_other_agency', value)
                        }
                        options={yesNoOptions}
                    />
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
                </div>
            </Panel>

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

            <Panel
                title={t('Complainant acknowledgement — Appendix 3')}
                className="col-span-full"
            >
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
                        {t(
                            'The complainant confirms that the information above is true and correct to the best of their knowledge. The RD Officer has read or reviewed the statement with them.',
                        )}
                    </span>
                </label>
                {errors.complainant_acknowledged && (
                    <p className="text-sm text-destructive">
                        {errors.complainant_acknowledged}
                    </p>
                )}
                <div className="grid gap-4 sm:grid-cols-2">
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
                </div>
            </Panel>

            {/* Evidence attachments */}
            <div className="col-span-full space-y-3">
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
                    label={t('Evidence Attachments')}
                    helperText={t(
                        'Images, video, audio or PDF — up to 5 files, 20MB each.',
                    )}
                />
                {errors.attachments && (
                    <p className="-mt-2 text-sm text-destructive">
                        {errors.attachments}
                    </p>
                )}
            </div>
        </FormLayout>
    );
}
