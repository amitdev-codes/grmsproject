// steps/escalation-step.tsx  (rendered by ApprovalStages when actionType === 'escalation' && approving)
import { FormSection } from '@/components/form-fields/form-section';
import { useTranslation } from '@/hooks/use-translation';
import {
    WfSelect,
    WfText,
} from '@modules/Grievance/components/review/wf-fields';
import { useWorkflowForm } from '@modules/Grievance/context/workflow-form-context';
import { useGrievanceOptions } from '@modules/Grievance/hooks/use-grievance-options';

export function EscalationStep() {
    const { t } = useTranslation();
    const { wd } = useWorkflowForm();
    const { yesNo } = useGrievanceOptions();

    return (
        <FormSection title={t('External review')}>
            <WfSelect
                name="external_review_requested"
                label={t('Does the complainant request an external review?')}
                options={yesNo}
            />
            {wd.external_review_requested === '1' && (
                <>
                    <WfText
                        name="referral_authority"
                        required
                        label={t('Referral authority')}
                    />
                    <WfText
                        name="referral_date"
                        required
                        type="date"
                        label={t('Referral date')}
                    />
                </>
            )}
        </FormSection>
    );
}
