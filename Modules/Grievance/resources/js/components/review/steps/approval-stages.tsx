// steps/approval-stages.tsx
import { FormSection } from '@/components/form-fields/form-section';
import { SelectField } from '@/components/form-fields/select-field';
import { RichTextEditor } from '@/components/rich-text-editor';
import { useTranslation } from '@/hooks/use-translation';
import { useWorkflowForm } from '../../../context/workflow-form-context';
import { useGrievanceOptions } from '../../../hooks/use-grievance-options';
import { WfSelect, WfText, WfTextarea } from '../wf-fields';
import { EscalationStep } from './escalation-step';

/** Final approval, decision approval, closure, escalation and monitoring all show the draft first. */
export function ApprovalStages() {
    const { actionType, form } = useWorkflowForm();
    const approving = form.data.workflow_decision === 'approve';

    return (
        <>
            <ResolutionPreview />
            {actionType === 'decision_approval' && <DecisionApprovalStep />}
            {actionType === 'closure' && approving && <ClosureStep />}
            {actionType === 'escalation' && approving && <EscalationStep />}
            {actionType === 'monitoring' && approving && <MonitoringStep />}
        </>
    );
}

function ResolutionPreview() {
    const { t } = useTranslation();
    const { resolutionDraft } = useWorkflowForm();

    return (
        <FormSection
            title={t('Resolution draft submitted for approval')}
            columns={false}
        >
            {resolutionDraft ? (
                <RichTextEditor
                    id="resolution_draft_preview"
                    label={t('Resolution draft submitted for approval')}
                    value={resolutionDraft.resolution_text}
                    onChange={() => undefined}
                    disabled
                />
            ) : (
                <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
                    {t('No resolution draft has been submitted yet.')}
                </p>
            )}
        </FormSection>
    );
}

function DecisionApprovalStep() {
    const { t } = useTranslation();
    const { wd, form } = useWorkflowForm();
    const { yesNo } = useGrievanceOptions();

    return (
        <FormSection title={t('Approval form — Appendix 4')}>
            {/* Not bound: the answer also switches the Next action between approve and reject */}
            <SelectField
                id="approval_status"
                label={t('Approval')}
                placeholder={t('Select')}
                value={wd.approval_status}
                onChange={(status) =>
                    form.setData((current) => ({
                        ...current,
                        workflow_data: {
                            ...current.workflow_data,
                            approval_status: status,
                        },
                        ...(status
                            ? {
                                  workflow_decision:
                                      status === '1' ? 'approve' : 'reject',
                              }
                            : {}),
                    }))
                }
                options={yesNo}
                error={
                    form.errors[
                        'workflow_data.approval_status' as keyof typeof form.errors
                    ]
                }
            />
            {wd.approval_status === '0' && (
                <WfText
                    name="approval_not_approved_reason"
                    label={t('If no, why?')}
                />
            )}
            <WfTextarea name="approval_decision" label={t('Decision')} />
        </FormSection>
    );
}

function ClosureStep() {
    const { t } = useTranslation();
    const { wd } = useWorkflowForm();
    const { yesNo } = useGrievanceOptions();

    return (
        <FormSection title={t('Outcome and satisfaction')}>
            <WfSelect
                name="acceptance"
                required
                label={t('Remedy accepted and verified?')}
                options={yesNo}
            />
            <WfSelect
                name="satisfaction_rating"
                required
                label={t('Satisfaction rating')}
                placeholder={t('Select rating')}
                options={[1, 2, 3, 4, 5].map((n) => ({
                    value: String(n),
                    label: String(n),
                }))}
            />
            <WfText
                name="decision_communicated_at"
                type="date"
                label={t('Date decision communicated')}
            />
            <WfSelect
                name="complainant_satisfied"
                label={t('Was the complainant satisfied with the outcome?')}
                options={yesNo}
            />
            {(wd.complainant_satisfied === '0' || wd.acceptance === '0') && (
                <WfSelect
                    name="external_review_advised"
                    label={t(
                        'Was the complainant notified of the right to external review?',
                    )}
                    options={yesNo}
                />
            )}
        </FormSection>
    );
}

function MonitoringStep() {
    const { t } = useTranslation();
    const { wd } = useWorkflowForm();
    const { yesNo } = useGrievanceOptions();

    return (
        <FormSection title={t('Monitoring and reporting')}>
            <WfTextarea
                name="monitoring_notes"
                required
                rows={4}
                label={t('Monitoring and reporting notes')}
            />
            <WfSelect
                name="register_updated"
                label={t('Has the Grievance Register been updated?')}
                options={yesNo}
            />
            {wd.register_updated === '0' && (
                <WfText
                    name="register_update_reason"
                    label={t('If no, why not?')}
                />
            )}
            <WfTextarea name="register_notes" label={t('Help Desk notes')} />
        </FormSection>
    );
}
