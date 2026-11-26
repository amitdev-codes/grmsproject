// steps/informal-resolution-step.tsx
import { FormSection } from '@/components/form-fields/form-section';
import { useTranslation } from '@/hooks/use-translation';
import { WfTextarea } from '@modules/Grievance/components/review/wf-fields';

export function InformalResolutionStep() {
    const { t } = useTranslation();

    return (
        <FormSection
            title={t('Informal resolution and satisfaction')}
            columns={false}
        >
            <WfTextarea
                name="informal_outcome"
                required
                label={t('Informal resolution and satisfaction')}
            />
        </FormSection>
    );
}
