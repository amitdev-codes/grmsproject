// steps/communication-assign-step.tsx
import { FormSection } from '@/components/form-fields/form-section';
import { InfoItem } from '@/components/layout/info-item';
import { useTranslation } from '@/hooks/use-translation';
import { useWorkflowForm } from '../../../context/workflow-form-context';
import { useGrievanceOptions } from '../../../hooks/use-grievance-options';
import { WfSelect, WfText, WfTextarea, WfRadio } from '../wf-fields';
import { ProjectAssignmentFields } from './project-assignment-fields';

export function CommunicationAssignStep() {
    const { t } = useTranslation();
    const { grievance, wd, caseValue } = useWorkflowForm();
    const { yesNo, timeframe } = useGrievanceOptions();

    return (
        <>
            <section className="rounded-lg border border-sky-200 bg-sky-50/50 p-3 dark:border-sky-900 dark:bg-sky-950/20">
                <FormSection title={t('Grievance submission')} compact>
                    <InfoItem label={t('Date received')}>
                        {caseValue('case_received_at') ||
                            grievance.created_at?.slice(0, 10) ||
                            '—'}
                    </InfoItem>
                    <InfoItem label={t('Lodged via')}>
                        {grievance.channel?.name || '—'}
                    </InfoItem>
                    <InfoItem label={t('Reference Number')}>
                        <span className="font-mono">
                            {grievance.reference_no ||
                                t('Assigned during registration')}
                        </span>
                    </InfoItem>
                    <InfoItem label={t('Complainant')}>
                        {grievance.is_anonymous
                            ? t('Anonymous')
                            : grievance.complainant_name}
                    </InfoItem>
                    <InfoItem label={t('Category')}>
                        {grievance.category?.name_en}
                    </InfoItem>
                    {grievance.channel?.code === 'web' && (
                        <InfoItem
                            label={t('Details provided during submission')}
                            wide
                        >
                            {grievance.description}
                        </InfoItem>
                    )}
                </FormSection>
            </section>

            <section className="rounded-lg border border-primary/20 bg-primary/[0.03] p-3">
                <FormSection title={t('Registration and handover')} compact>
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
                    <WfSelect
                        name="registered_on_register"
                        label={t('Registered in grievance register?')}
                        options={yesNo}
                    />
                </FormSection>
            </section>

            <section className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3 dark:border-emerald-900 dark:bg-emerald-950/20">
                <FormSection title={t('Initial acknowledgement')} compact>
                    <WfText
                        name="acknowledgement_date"
                        type="date"
                        label={t('Acknowledgement date')}
                    />
                    <WfRadio
                        name="proposed_timeframe"
                        legend={t('Proposed resolution timeframe')}
                        fullWidth={false}
                        options={timeframe}
                    />
                    <WfText
                        name="proposed_resolution_due_date"
                        type="date"
                        label={t('Proposed due date')}
                    />
                    <WfSelect
                        name="sufficient_information"
                        label={t('Sufficient information provided?')}
                        options={yesNo}
                    />
                    {wd.sufficient_information === '0' && (
                        <>
                            <WfTextarea
                                name="additional_information_required"
                                label={t('Additional information required')}
                            />
                            <WfText
                                name="additional_information_requested_at"
                                type="date"
                                label={t('Date complainant notified')}
                            />
                        </>
                    )}
                </FormSection>
            </section>
        </>
    );
}
