// steps/finding-fields.tsx
import { FormSection } from '@/components/form-fields/form-section';
import { useTranslation } from '@/hooks/use-translation';
import { WfText, WfTextarea } from '../wf-fields';

export function FindingFields() {
    const { t } = useTranslation();

    return (
        <FormSection title={t('Dated finding or action taken')}>
            <WfText name="finding_date" type="date" label={t('Finding date')} />
            <WfTextarea
                name="finding"
                rows={5}
                label={t('Finding and notes')}
            />
        </FormSection>
    );
}
