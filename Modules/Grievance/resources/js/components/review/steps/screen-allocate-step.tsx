// steps/screen-allocate-step.tsx
import { Select2Field } from '@/components/form-fields';
import { FormSection } from '@/components/form-fields/form-section';
import { useTranslation } from '@/hooks/use-translation';
import { useWorkflowForm } from '../../../context/workflow-form-context';
import { useGrievanceOptions } from '../../../hooks/use-grievance-options';
import { WfSelect, WfText, WfTextarea } from '../wf-fields';

export function ScreenAllocateStep() {
    const { t } = useTranslation();
    const { form, wd, options } = useWorkflowForm();
    const { yesNo } = useGrievanceOptions();
    const { data, setData, errors } = form;

    return (
        <>
            <FormSection title={t('Allocation')}>
                <Select2Field
                    id="division_id"
                    required
                    label={t('Allocate to division')}
                    value={data.division_id}
                    onChange={(v) =>
                        setData((c) => ({
                            ...c,
                            division_id: v,
                            section_id: '',
                            officer_id: '',
                        }))
                    }
                    options={options.divisionOptions}
                    placeholder={t('Select a division')}
                    error={errors.division_id}
                />
                <Select2Field
                    id="section_id"
                    required
                    label={t('Allocate to section')}
                    value={data.section_id}
                    onChange={(v) =>
                        setData((c) => ({
                            ...c,
                            section_id: v,
                            officer_id: '',
                        }))
                    }
                    options={options.sectionOptions}
                    placeholder={t('Select a section')}
                    error={errors.section_id}
                />
                <Select2Field
                    id="officer_id"
                    required
                    label={t('Assign investigator')}
                    value={data.officer_id}
                    onChange={(v) => setData('officer_id', v)}
                    options={options.investigatorOptions}
                    placeholder={t('Select an investigator')}
                    error={errors.officer_id}
                />
                {options.investigatorOptions.length === 0 && (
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

            <FormSection title={t('Grievance allocation — Appendix 4')}>
                <WfSelect
                    name="is_appropriate_division_section"
                    label={t('Handled by the appropriate division/section?')}
                    options={yesNo}
                />
                {wd.is_appropriate_division_section === '0' && (
                    <>
                        <WfSelect
                            name="referred_to_appropriate_section"
                            label={t(
                                'Referred to the appropriate section/region?',
                            )}
                            options={yesNo}
                        />
                        {wd.referred_to_appropriate_section === '1' ? (
                            <WfText
                                name="section_referral_date"
                                type="date"
                                label={t('Referral date')}
                            />
                        ) : (
                            <WfText
                                name="section_referral_reason"
                                label={t('If not referred, why not?')}
                            />
                        )}
                    </>
                )}
                <WfText name="allocation_notes" label={t('Allocation notes')} />
            </FormSection>

            <FormSection title={t('Screening')}>
                <WfSelect
                    name="severity"
                    label={t('Severity')}
                    placeholder={t('Select severity')}
                    options={[
                        { value: 'high', label: t('High') },
                        { value: 'medium', label: t('Medium') },
                        { value: 'low', label: t('Low') },
                    ]}
                />
                <WfSelect
                    name="repeat_case"
                    label={t('Repeat grievance?')}
                    options={yesNo}
                />
                <WfTextarea
                    name="requested_remedy"
                    label={t('Requested remedy')}
                />
            </FormSection>
        </>
    );
}
