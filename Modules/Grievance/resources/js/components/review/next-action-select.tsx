// components/review/next-action-select.tsx
import { useTranslation } from '@/hooks/use-translation';
import { useWorkflowForm } from '../../context/workflow-form-context';
import type { WorkflowDecision } from '../../types/grievance';

export function NextActionSelect({
    value,
    onChange,
}: {
    value: WorkflowDecision;
    onChange: (v: WorkflowDecision) => void;
}) {
    const { t } = useTranslation();
    const {
        actionType,
        isCommunicationOfficerStep,
        isInitialAcknowledgement,
        workflowStep,
        form,
    } = useWorkflowForm();

    const isGrievanceManagerFinalApproval =
        actionType === 'final_approval' &&
        workflowStep?.role_name === 'Grievance Manager';
    const usesProjectHandover =
        isCommunicationOfficerStep || actionType === 'investigation';

    const investigationOutcome =
        form.data.workflow_data.investigation_outcome ?? '';

    const defaultLabel = (
        {
            final_approval: t('Approve and resolve'),
            informal_resolution: t('Resolve informally'),
            decision_approval: t('Approve decision'),
            closure: t('Notify and record outcome'),
            escalation: t('Record escalation and refer'),
            monitoring: t('Complete monitoring report'),
        } as Record<string, string>
    )[actionType];

    const approveLabel = usesProjectHandover
        ? actionType === 'investigation'
            ? investigationOutcome === 'resolved'
                ? t(
                      'Resolved — forward to Grievance Manager for final approval',
                  )
                : t('Not resolved — assign to next level')
            : t('Not resolved — assign to next level')
        : (defaultLabel ??
          (workflowStep?.approval_action === 'resolve'
              ? t('Resolve and close grievance')
              : t('Forward to next workflow step')));

    const rejectLabel =
        actionType === 'informal_resolution'
            ? t('Not resolved informally — proceed to formal submission')
            : actionType === 'decision_approval'
              ? t('Decision not accepted — escalate')
              : actionType === 'closure'
                ? t('Outcome not accepted — return to investigation')
                : t('Reject or return for changes');

    return (
        <div className="space-y-1.5">
            <label htmlFor="workflow_decision" className="sr-only">
                {t('Next action')}
            </label>
            <select
                id="workflow_decision"
                value={value}
                onChange={(e) => onChange(e.target.value as WorkflowDecision)}
                className="h-10 w-full rounded-md border bg-background px-3 text-sm"
            >
                {isGrievanceManagerFinalApproval ? (
                    <option value="approve">{t('Approve and resolve')}</option>
                ) : usesProjectHandover ? (
                    <>
                        <option value="approve">{approveLabel}</option>
                        {isCommunicationOfficerStep && (
                            <option value="record_finding">
                                {t(
                                    'Save dated finding and remain at this level',
                                )}
                            </option>
                        )}
                    </>
                ) : isInitialAcknowledgement ? (
                    <option value="acknowledge">
                        {t('Acknowledge receipt and start investigation')}
                    </option>
                ) : (
                    <option value="approve">{approveLabel}</option>
                )}
                {!usesProjectHandover && !isGrievanceManagerFinalApproval && (
                    <>
                        <option value="record_finding">
                            {t('Save dated finding and remain at this level')}
                        </option>
                        <option value="reject">{rejectLabel}</option>
                    </>
                )}
            </select>
        </div>
    );
}
