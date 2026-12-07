// hooks/use-workflow-form-state.ts
import { router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { route } from 'ziggy-js';
import type { Grievance } from '@modules/Grievance/pages/Grievances/columns';
import type { LookupOption } from '../Lookup/lookup';
import type {
    InvestigationActivity,
    ResolutionDraft,
    WorkflowAction,
    WorkflowFormValues,
    WorkflowStep,
} from '../types/grievance';

import { makeCaseValue } from '../utils/case-value';
import { buildWorkflowData, initialDecision } from '../utils/initial-values';
import { buildWorkflowPayload } from '../utils/payload';

interface Args {
    grievance: Grievance;
    workflowStep: WorkflowStep | null;
    workflowActions: WorkflowAction[];
    resolutionDraft: ResolutionDraft | null;
    offices: LookupOption[];
}

export function useWorkflowFormState({
    grievance,
    workflowStep,
    workflowActions,
    resolutionDraft,
    offices,
}: Args) {
    const caseValue = makeCaseValue(grievance.case_management);
    const assignmentAction = [...workflowActions]
        .reverse()
        .find((a) => a.data?.officer_id);

    const form = useForm<WorkflowFormValues>({
        division_id: grievance.division?.id
            ? String(grievance.division.id)
            : '',
        section_id: grievance.section?.id ? String(grievance.section.id) : '',
        office_id: String(
            offices.find((o) => o.name === 'Consultant')?.id ?? '',
        ),
        officer_role: '',
        officer_id: '',
        project_id: grievance.project?.id ? String(grievance.project.id) : '',
        remarks: grievance.remarks ?? '',
        documents: [],
        acknowledgement_document: null,
        resolution_html: resolutionDraft?.resolution_text ?? '',
        workflow_decision: initialDecision(grievance, workflowStep),
        workflow_data: buildWorkflowData(
            caseValue,
            grievance,
            assignmentAction,
        ),
        investigation_activities: [],
    });

    const [submitting, setSubmitting] = useState(false);

    /** Functional update, so two calls in one handler don't overwrite each other. */
    const setWd = (field: string, value: string) =>
        form.setData((current) => ({
            ...current,
            workflow_data: { ...current.workflow_data, [field]: value },
        }));

    const saveInvestigationActivities = () => {
        const { data } = form;
        form.clearErrors();

        if (!workflowStep || workflowStep.action_type !== 'investigation') {
            form.setError(
                'investigation_activities',
                'Investigation activities can only be saved at an investigation level.',
            );

            return;
        }

        if (data.investigation_activities.length === 0) {
            form.setError(
                'investigation_activities',
                'Add at least one investigation activity before saving.',
            );

            return;
        }

        const activityFiles = data.investigation_activities.flatMap(
            (activity) => activity.supporting_files ?? [],
        );
        let documentIndex = 0;
        const investigation_activities = data.investigation_activities.map(
            ({ supporting_files = [], ...activity }) => ({
                ...activity,
                document_indexes: supporting_files.map(() => documentIndex++),
            }),
        );

        router.post(
            route('grievances.workflow-action', grievance.id),
            {
                decision: 'record_finding',
                reason: null,
                workflow_data: buildWorkflowPayload({}),
                documents: activityFiles,
                investigation_activities,
            },
            {
                preserveScroll: true,
                forceFormData: true,
                onStart: () => setSubmitting(true),
                onFinish: () => setSubmitting(false),
                onSuccess: () => form.setData('investigation_activities', []),
                onError: (errs: Record<string, string>) =>
                    form.setError(
                        errs as Record<keyof WorkflowFormValues, string>,
                    ),
            },
        );
    };

    const submitAction = () => {
        const { data } = form;
        form.clearErrors();

        const url = route('grievances.workflow-action', grievance.id);
        const options = {
            preserveScroll: true,
            forceFormData: true,
            onStart: () => setSubmitting(true),
            onFinish: () => setSubmitting(false),
            onError: (errs: Record<string, string>) =>
                form.setError(errs as Record<keyof WorkflowFormValues, string>),
        };
        const base = {
            decision: data.workflow_decision,
            reason: data.remarks,
            documents: data.documents,
            acknowledgement_document: data.acknowledgement_document,
            workflow_data: buildWorkflowPayload(data.workflow_data),
        };

        if (data.workflow_decision === 'reject' && !data.remarks.trim()) {
            form.setError('remarks', 'Rejection remarks are required.');

            return;
        }

        // reject and acknowledge send the same payload
        if (['reject', 'acknowledge'].includes(data.workflow_decision)) {
            router.post(url, base, options);

            return;
        }

        if (!workflowStep) {
            form.setError(
                'remarks',
                'There is no active configured workflow step.',
            );

            return;
        }

        const activityFiles = data.investigation_activities.flatMap(
            (a) => a.supporting_files ?? [],
        );
        let documentIndex = data.documents.length;
        const investigation_activities = data.investigation_activities.map(
            ({ supporting_files = [], ...activity }) => ({
                ...activity,
                document_indexes: supporting_files.map(() => documentIndex++),
            }),
        );

        router.post(
            url,
            {
                ...base,
                division_id: data.division_id,
                section_id: data.section_id,
                office_id: data.office_id,
                officer_role: data.officer_role,
                officer_id: data.officer_id,
                project_id: data.project_id,
                resolution_html: data.resolution_html,
                documents: [...data.documents, ...activityFiles],
                investigation_activities,
            },
            options,
        );
    };

    const savedActivities = workflowActions
        .filter(
            (action) =>
                action.from_step_number === workflowStep?.step_number &&
                action.actor_id === grievance.assigned_officer_id,
        )
        .flatMap((action) => {
            const list = action.data?.investigation_activities;

            return Array.isArray(list)
                ? list.map((activity, index) => ({
                      ...(activity as InvestigationActivity),
                      saved_by: action.actor,
                      saved_at: action.created_at,
                      key: `${action.id}-${index}`,
                  }))
                : [];
        });

    return {
        form,
        caseValue,
        setWd,
        submitAction,
        saveInvestigationActivities,
        submitting,
        savedActivities,
    };
}
