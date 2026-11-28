import { Select2Field } from '@/components/form-fields';
import { FormSection } from '@/components/form-fields/form-section';
import { InfoItem } from '@/components/layout/info-item';
import { useTranslation } from '@/hooks/use-translation';
import { useEffect } from 'react';
import { useWorkflowForm } from '../../../context/workflow-form-context';

const nextRoleByStep: Record<number, string> = {
    2: 'PROJECT_SUPERVISOR',
    3: 'REGIONAL_MANAGER',
};

export function NextLevelAssignmentFields() {
    const { t } = useTranslation();
    const { form, workflowStep, grievance, officers, offices, roleOptions } =
        useWorkflowForm();
    const { data, errors, setData } = form;
    const roleCode = nextRoleByStep[workflowStep?.step_number ?? 0];
    const role = roleOptions.find((option) => option.code === roleCode);
    const officeId = String(
        offices.find((office) => office.code === 'RD_OFFICE')?.id ?? '',
    );
    const projectId = grievance.project?.id;
    const outcome = data.workflow_data.investigation_outcome;
    const eligibleOfficers = officers.filter(
        (officer) =>
            officer.project_id === projectId &&
            officer.office_id === Number(officeId) &&
            officer.roles.includes(role?.name ?? '') &&
            officer.district_id === grievance.project?.district_id &&
            officer.division_id === grievance.project?.division_id,
    );
    const soleEligibleOfficer =
        eligibleOfficers.length === 1 ? eligibleOfficers[0] : null;

    useEffect(() => {
        if (
            outcome === 'not_resolved' &&
            role &&
            soleEligibleOfficer &&
            data.officer_id !== String(soleEligibleOfficer.id)
        ) {
            setData((current) => ({
                ...current,
                officer_id: String(soleEligibleOfficer.id),
                officer_role: role?.name ?? '',
                office_id: officeId,
                project_id: String(projectId ?? ''),
                division_id: String(grievance.project?.division_id ?? ''),
            }));
        }
    }, [
        data.officer_id,
        grievance.project?.division_id,
        officeId,
        outcome,
        projectId,
        role,
        setData,
        soleEligibleOfficer,
    ]);

    if (data.workflow_decision !== 'approve') {
        return null;
    }

    return (
        <FormSection title={t('Assign to the next level')}>
            <InfoItem label={t('Project')}>
                {grievance.project?.title ?? t('Project unavailable')}
            </InfoItem>
            <InfoItem label={t('Next stage')}>
                {outcome === 'resolved'
                    ? t('Grievance Manager — final approval')
                    : outcome === 'not_resolved'
                      ? (role?.name ?? t('Grievance Manager — final approval'))
                      : t('Choose an investigation outcome')}
            </InfoItem>
            {outcome === 'not_resolved' &&
                role &&
                eligibleOfficers.length === 1 && (
                    <InfoItem label={t('Assigned to')}>
                        {eligibleOfficers[0].name}
                    </InfoItem>
                )}
            {outcome === 'not_resolved' &&
                role &&
                eligibleOfficers.length > 1 && (
                    <Select2Field
                        id="officer_id"
                        required
                        label={t('Choose next-level user')}
                        value={data.officer_id}
                        onChange={(value) =>
                            setData((current) => ({
                                ...current,
                                officer_id: value,
                                officer_role: role.name,
                                office_id: officeId,
                                project_id: String(projectId ?? ''),
                                division_id: String(
                                    grievance.project?.division_id ?? '',
                                ),
                            }))
                        }
                        options={eligibleOfficers.map((officer) => ({
                            value: String(officer.id),
                            label: officer.name,
                        }))}
                        placeholder={t('Select a user')}
                        error={errors.officer_id}
                    />
                )}
            {outcome === 'not_resolved' &&
                role &&
                eligibleOfficers.length === 0 && (
                    <p
                        role="alert"
                        className="text-sm text-destructive sm:col-span-2"
                    >
                        {t(
                            'No active user with this role is assigned to the project, region and district.',
                        )}
                    </p>
                )}
        </FormSection>
    );
}
