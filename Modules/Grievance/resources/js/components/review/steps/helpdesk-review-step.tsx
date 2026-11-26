// steps/helpdesk-review-step.tsx
import { FormSection } from '@/components/form-fields/form-section';
import { useTranslation } from '@/hooks/use-translation';
import { useWorkflowForm } from '../../../context/workflow-form-context';
import { useGrievanceOptions } from '../../../hooks/use-grievance-options';
import { WfSelect, WfText } from '../wf-fields';

export function HelpdeskReviewStep() {
    const { t } = useTranslation();
    const { wd, form } = useWorkflowForm();
    const { yesNo } = useGrievanceOptions();
    const { setData, errors } = form;

    return (
        <FormSection title={t('Formal grievance registration — Appendix 4')}>
            <WfText
                name="case_received_at"
                type="date"
                label={t('Date received')}
            />
            <WfSelect
                name="lodged_via"
                label={t('Grievance lodged')}
                options={[
                    { value: 'in_person', label: t('In person') },
                    { value: 'in_writing', label: t('In writing') },
                    { value: 'verbally', label: t('Verbally') },
                ]}
            />
            <WfSelect
                name="registered_on_register"
                label={t('Has the grievance been registered?')}
                options={yesNo}
            />
            {wd.registered_on_register === '0' && (
                <WfText
                    name="registration_not_done_reason"
                    label={t('If no, why not?')}
                />
            )}
            <WfSelect
                name="grievance_type"
                label={t('Type of grievance')}
                options={[
                    { value: 'service_delivery', label: t('Service delivery') },
                    { value: 'staff_conduct', label: t('Staff conduct') },
                ]}
            />
            <WfSelect
                name="nature_of_grievance"
                label={t('Nature of grievance')}
                options={[
                    {
                        value: 'administrative_decision',
                        label: t('Administrative decision'),
                    },
                    {
                        value: 'policy_procedure_practice',
                        label: t('Policy, procedure or practice'),
                    },
                    { value: 'other', label: t('Other') },
                ]}
            />
            {wd.nature_of_grievance === 'other' && (
                <WfText name="nature_other" label={t('Specify nature')} />
            )}
            <WfText name="relevant_manager" label={t('Relevant manager')} />
            <WfSelect
                name="complainant_acknowledged"
                label={t('Complainant reviewed the statement of truth?')}
                options={yesNo}
            />
            <WfSelect
                name="signature_available"
                label={t('Is a complainant signature available?')}
                options={yesNo}
            />

            {wd.signature_available === '1' && (
                <>
                    <WfText
                        name="complainant_signature_date"
                        type="date"
                        label={t('Signature date')}
                    />
                    <div className="space-y-2">
                        <label
                            className="text-sm font-medium"
                            htmlFor="acknowledgement_document"
                        >
                            {t('Upload signed Appendix 3 form')}
                        </label>
                        <input
                            id="acknowledgement_document"
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png,.webp"
                            onChange={(e) =>
                                setData(
                                    'acknowledgement_document',
                                    e.target.files?.[0] ?? null,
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
                                {errors.acknowledgement_document}
                            </p>
                        )}
                    </div>
                </>
            )}

            {wd.signature_available === '0' && (
                <WfText
                    name="signature_unavailable_reason"
                    label={t('Why is a signature unavailable?')}
                />
            )}
        </FormSection>
    );
}
