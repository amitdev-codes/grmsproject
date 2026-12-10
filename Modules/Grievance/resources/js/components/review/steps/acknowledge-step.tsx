// steps/acknowledge-step.tsx
import { FormSection } from '@/components/form-fields/form-section';
import { useTranslation } from '@/hooks/use-translation';
import {
    WfSelect,
    WfText,
} from '@modules/Grievance/components/review/wf-fields';
import { useWorkflowForm } from '@modules/Grievance/context/workflow-form-context';
import { useGrievanceOptions } from '@modules/Grievance/hooks/use-grievance-options';
import { todayIso } from '@modules/Grievance/utils/dates';

export function AcknowledgeStep() {
    const { t } = useTranslation();
    const { wd } = useWorkflowForm();
    const { yesNo } = useGrievanceOptions();

    return (
        <FormSection title={t('Acknowledgement and timeframe — Appendix 4')}>
            <WfText
                name="acknowledgement_date"
                type="date"
                label={t('Acknowledgement date')}
                max={todayIso()}
                required
            />
            <WfSelect
                name="proposed_timeframe"
                label={t('Proposed timeframe')}
                required
                options={[
                    {
                        value: 'standard',
                        label: t('Standard — within 30 working days'),
                    },
                    {
                        value: 'complex',
                        label: t('Complex — more than 30 working days'),
                    },
                ]}
            />
            <WfText
                name="proposed_resolution_due_date"
                type="date"
                label={t('Proposed due date')}
                min={todayIso()}
                required
            />
            <WfSelect
                name="sufficient_information"
                label={t('Sufficient information to investigate?')}
                required
                options={yesNo}
            />
            {wd.sufficient_information === '0' && (
                <>
                    <WfText
                        name="additional_information_required"
                        label={t('Additional information required')}
                        required
                    />
                    <WfText
                        name="additional_information_requested_at"
                        type="date"
                        label={t('Date complainant notified')}
                        required
                    />
                </>
            )}
        </FormSection>
    );
}
