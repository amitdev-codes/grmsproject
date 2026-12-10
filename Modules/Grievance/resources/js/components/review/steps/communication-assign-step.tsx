// steps/communication-assign-step.tsx
import { FormSection } from '@/components/form-fields/form-section';
import { useTranslation } from '@/hooks/use-translation';
import { useWorkflowForm } from '../../../context/workflow-form-context';
import { useGrievanceOptions } from '../../../hooks/use-grievance-options';
import { todayIso } from '../../../utils/dates';
import { WfSelect, WfText, WfTextarea, WfRadio } from '../wf-fields';
import { ProjectAssignmentFields } from './project-assignment-fields';
import { ArrowRightLeft, MessageSquareText } from 'lucide-react';

export function CommunicationAssignStep() {
    const { t } = useTranslation();
    const { wd } = useWorkflowForm();
    const { yesNo, timeframe } = useGrievanceOptions();

    return (
        <>
            <section className="rounded-lg border border-primary/20 bg-primary/[0.03] p-3">
                <FormSection
                    title={
                        <span className="inline-flex items-center gap-1.5">
                            <ArrowRightLeft className="size-4 text-primary" />
                            {t('Registration and handover')}
                        </span>
                    }
                    compact
                >
                    <ProjectAssignmentFields />
                    <WfSelect
                        name="priority"
                        required
                        label={t('Grievance priority')}
                        options={[
                            { value: 'low', label: t('Low') },
                            { value: 'medium', label: t('Medium') },
                            { value: 'high', label: t('High') },
                            { value: 'sensitive', label: t('Sensitive') },
                        ]}
                    />
                </FormSection>
            </section>

            <section className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3 dark:border-emerald-900 dark:bg-emerald-950/20">
                <FormSection
                    title={
                        <span className="inline-flex items-center gap-1.5">
                            <MessageSquareText className="size-4 text-primary" />
                            {t('Initial acknowledgement')}
                        </span>
                    }
                    compact
                >
                    <WfText
                        name="acknowledgement_date"
                        type="date"
                        label={t('Acknowledgement date')}
                        max={todayIso()}
                        required
                    />
                    <WfRadio
                        name="proposed_timeframe"
                        legend={t('Proposed resolution timeframe')}
                        fullWidth={false}
                        required
                        options={timeframe}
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
                        label={t('Sufficient information provided?')}
                        required
                        options={yesNo}
                    />
                    {wd.sufficient_information === '0' && (
                        <>
                            <WfTextarea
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
            </section>
        </>
    );
}
