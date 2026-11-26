// steps/allocate-division-step.tsx
import { Select2Field } from '@/components/form-fields';
import { FormSection } from '@/components/form-fields/form-section';
import { useTranslation } from '@/hooks/use-translation';
import { useWorkflowForm } from '../../../context/workflow-form-context';

export function AllocateDivisionStep() {
    const { t } = useTranslation();
    const { form, options } = useWorkflowForm();

    return (
        <FormSection title={t('Allocation')}>
            <Select2Field
                id="division_id"
                required
                label={t('Forward to division')}
                value={form.data.division_id}
                onChange={(v) => form.setData('division_id', v)}
                options={options.divisionOptions}
                placeholder={t('Select a division')}
                error={form.errors.division_id}
            />
        </FormSection>
    );
}
