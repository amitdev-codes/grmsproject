// steps/officer-assign-step.tsx
import { FormSection } from '@/components/form-fields/form-section';
import { useTranslation } from '@/hooks/use-translation';
import { OfficeAssignmentFields } from './office-assignment-fields';

export function OfficerAssignStep() {
    const { t } = useTranslation();

    return (
        <FormSection title={t('Assign officer')}>
            <OfficeAssignmentFields />
        </FormSection>
    );
}
