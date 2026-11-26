// steps/prepare-resolution-step.tsx
import { FormSection } from '@/components/form-fields/form-section';
import { RichTextEditor } from '@/components/rich-text-editor';
import { useTranslation } from '@/hooks/use-translation';
import { useWorkflowForm } from '../../../context/workflow-form-context';

export function PrepareResolutionStep() {
    const { t } = useTranslation();
    const { form } = useWorkflowForm();

    return (
        <FormSection title={t('Proposed resolution draft')} columns={false}>
            <RichTextEditor
                id="resolution_html"
                label={t('Proposed resolution draft')}
                value={form.data.resolution_html}
                onChange={(v) => form.setData('resolution_html', v)}
                error={form.errors.resolution_html}
            />
        </FormSection>
    );
}
