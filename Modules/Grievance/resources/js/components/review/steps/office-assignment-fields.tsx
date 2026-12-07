// steps/office-assignment-fields.tsx  (was the officeAssignmentFields JSX variable)
import { Select2Field } from '@/components/form-fields';
import { useTranslation } from '@/hooks/use-translation';
import { useWorkflowForm } from '@modules/Grievance/context/workflow-form-context';

export function OfficeAssignmentFields() {
    const { t } = useTranslation();
    const { form, options } = useWorkflowForm();
    const { data, setData, errors } = form;

    return (
        <>
            <Select2Field
                id="office_id"
                required
                label={t('Assign from office')}
                value={data.office_id}
                onChange={(v) =>
                    setData((c) => ({
                        ...c,
                        office_id: v,
                        officer_role: '',
                        officer_id: '',
                    }))
                }
                options={options.officeOptions}
                placeholder={t('Select an office')}
                error={errors.office_id}
            />
            <Select2Field
                id="officer_role"
                required
                label={t('Consultant role')}
                value={data.officer_role}
                onChange={(v) =>
                    setData((c) => ({ ...c, officer_role: v, officer_id: '' }))
                }
                options={options.officerRoleOptions}
                placeholder={t('Select a role')}
                error={errors.officer_role}
            />
            <Select2Field
                id="officer_id"
                required
                label={t('Assign user')}
                value={data.officer_id}
                onChange={(v) => setData('officer_id', v)}
                options={options.officeRoleUsers}
                placeholder={t('Select a user')}
                error={errors.officer_id}
            />
            {options.officeRoleUsers.length === 0 && (
                <p
                    role="alert"
                    className="text-sm text-destructive sm:col-span-2"
                >
                    {t(
                        'No active users with this office and role are available for assignment.',
                    )}
                </p>
            )}
        </>
    );
}
