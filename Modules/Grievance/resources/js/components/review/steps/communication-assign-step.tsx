// steps/communication-assign-step.tsx
import { FormSection } from '@/components/form-fields/form-section';
import { RadioField } from '@/components/form-fields/radio-field';
import { InfoItem } from '@/components/layout/info-item';
import { useTranslation } from '@/hooks/use-translation';
import { useWorkflowForm } from '../../../context/workflow-form-context';
import { useGrievanceOptions } from '../../../hooks/use-grievance-options';
import {
    WfCheckbox,
    WfSelect,
    WfText,
    WfTextarea,
    WfRadio,
} from '../wf-fields';
import { OfficeAssignmentFields } from './office-assignment-fields';

export function CommunicationAssignStep() {
    const { t } = useTranslation();
    const { grievance, channels, wd, setWd } = useWorkflowForm();
    const { yesNo, strategy, timeframe } = useGrievanceOptions();

    return (
        <>
            {grievance.channel?.code === 'web' && (
                <FormSection title={t('Web grievance submission')}>
                    <dl className="contents">
                        <InfoItem label={t('Reference Number')}>
                            <span className="font-mono">
                                {grievance.reference_no ||
                                    t('Assigned during registration')}
                            </span>
                        </InfoItem>
                        <InfoItem label={t('Channel')}>
                            {grievance.channel?.name}
                        </InfoItem>
                        <InfoItem label={t('Complainant')}>
                            {grievance.is_anonymous
                                ? t('Anonymous')
                                : grievance.complainant_name}
                        </InfoItem>
                        <InfoItem label={t('Category')}>
                            {grievance.category?.name_en}
                        </InfoItem>
                        <InfoItem
                            label={t('Details provided during submission')}
                            wide
                        >
                            {grievance.description}
                        </InfoItem>
                    </dl>
                </FormSection>
            )}

            <FormSection title={t('Registration and handover')}>
                {/* Not bound: choosing "not resolved" also clears the resolution text */}
                <RadioField
                    legend={t('Was the grievance resolved at registration?')}
                    name="registration_outcome"
                    value={wd.registration_outcome}
                    onChange={(value) => {
                        setWd('registration_outcome', value);

                        if (value === 'not_resolved')
                            {
                                setWd('resolution_description', '');
                            }
                    }}
                    options={[
                        {
                            value: 'resolved',
                            label: t('Resolved — send to final review'),
                        },
                        {
                            value: 'not_resolved',
                            label: t('Not resolved — assign to Consultant'),
                        },
                    ]}
                />

                {wd.registration_outcome === 'resolved' ? (
                    <WfTextarea
                        name="resolution_description"
                        label={t('Resolution description')}
                    />
                ) : (
                    <OfficeAssignmentFields />
                )}

                <WfText
                    name="case_received_at"
                    type="date"
                    label={t('Date received')}
                />
                <WfSelect
                    name="lodged_via"
                    label={t('Lodged via')}
                    options={channels.map((c) => ({
                        value: c.code,
                        label: c.name,
                    }))}
                />
                <WfSelect
                    name="registered_on_register"
                    label={t('Registered in grievance register?')}
                    options={yesNo}
                />
                {wd.registered_on_register === '0' && (
                    <WfText
                        name="registration_not_done_reason"
                        label={t('Reason registration is incomplete')}
                    />
                )}
            </FormSection>

            <FormSection title={t('Initial acknowledgement')}>
                <WfText
                    name="acknowledgement_date"
                    type="date"
                    label={t('Acknowledgement date')}
                />
                <WfRadio
                    name="proposed_timeframe"
                    legend={t('Proposed resolution timeframe')}
                    wide={false}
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

            <FormSection title={t('Investigation strategy')}>
                <WfCheckbox
                    name="investigation_strategy"
                    legend={t('Investigation strategy (select all that apply)')}
                    options={strategy}
                />
                {wd.investigation_strategy.split(',').includes('other') && (
                    <WfTextarea
                        name="investigation_strategy_other"
                        rows={2}
                        label={t('Other strategy')}
                    />
                )}
            </FormSection>
        </>
    );
}
