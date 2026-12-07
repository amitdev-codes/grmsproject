// steps/allocate-section-step.tsx
import { Select2Field } from '@/components/form-fields';
import { FormSection } from '@/components/form-fields/form-section';
import { useTranslation } from '@/hooks/use-translation';
import { useWorkflowForm } from '../../../context/workflow-form-context';

export function AllocateSectionStep() {
    const { t } = useTranslation();
    const { form, options } = useWorkflowForm();

    return (
        <FormSection title={t('Allocation')}>
            <Select2Field
                id="section_id"
                required
                label={t('Forward to section')}
                value={form.data.section_id}
                onChange={(v) => form.setData('section_id', v)}
                options={options.sectionOptions}
                placeholder={t('Select a section')}
                error={form.errors.section_id}
            />
        </FormSection>
    );
}
