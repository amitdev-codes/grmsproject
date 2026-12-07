import { Select2Field } from '@/components/form-fields';
import { useTranslation } from '@/hooks/use-translation';
import { useWorkflowForm } from '../../../context/workflow-form-context';

export function ProjectAssignmentFields() {
    const { t } = useTranslation();
    const {
        form,
        grievance,
        projectTypes,
        projects,
        roleOptions,
        officers,
        offices,
    } = useWorkflowForm();
    const { data, errors, setData } = form;
    const category = data.workflow_data.project_category ?? '';
    const categoryTypes = projectTypes.filter(
        (type) => type.category === category,
    );
    const categoryProjects = projects.filter(
        (project) =>
            categoryTypes.some((type) => type.id === project.project_type_id) &&
            (!grievance.division?.id ||
                project.division_id === grievance.division.id) &&
            (!grievance.district?.id ||
                project.district_id === grievance.district.id),
    );
    const selectedProjects = categoryProjects;
    const selectedProject = projects.find(
        (project) => String(project.id) === data.project_id,
    );
    const projectType = projectTypes.find(
        (type) => type.id === selectedProject?.project_type_id,
    );
    const mappedRoles = roleOptions.filter((role) =>
        projectType?.assigned_role.includes(role.code),
    );
    const officeId = String(
        offices.find((office) => office.code === projectType?.office)?.id ?? '',
    );
    const assignedRole = data.officer_role;
    const assignedOfficers = officers.filter(
        (officer) =>
            String(officer.project_id ?? '') === data.project_id &&
            String(officer.office_id ?? '') === officeId &&
            officer.roles.includes(assignedRole) &&
            officer.district_id === selectedProject?.district_id &&
            officer.division_id === selectedProject?.division_id,
    );

    return (
        <>
            <Select2Field
                id="project_category"
                required
                label={t('Project type category')}
                value={category}
                onChange={(value) => {
                    setData((current) => ({
                        ...current,
                        project_id: '',
                        office_id: '',
                        officer_role: '',
                        officer_id: '',
                        workflow_data: {
                            ...current.workflow_data,
                            project_category: value,
                        },
                    }));
                }}
                options={Array.from(
                    new Set(projectTypes.map((type) => type.category)),
                ).map((value) => ({
                    value,
                    label: value.replaceAll('_', ' '),
                }))}
                placeholder={t('Select a category')}
                error={errors.project_id}
            />
            <Select2Field
                id="project_id"
                required
                label={t('Project')}
                value={data.project_id}
                onChange={(value) => {
                    const project = selectedProjects.find(
                        (candidate) => String(candidate.id) === value,
                    );
                    const type = projectTypes.find(
                        (candidate) =>
                            candidate.id === project?.project_type_id,
                    );
                    const mappedOfficeId = String(
                        offices.find((office) => office.code === type?.office)
                            ?.id ?? '',
                    );
                    setData((current) => ({
                        ...current,
                        project_id: value,
                        office_id: mappedOfficeId,
                        officer_role: '',
                        officer_id: '',
                    }));
                }}
                options={selectedProjects.map((project) => ({
                    value: String(project.id),
                    label: `${project.code} — ${project.title}`,
                }))}
                placeholder={t('Select a project')}
                error={errors.project_id}
            />
            {selectedProject && (
                <>
                    <Select2Field
                        id="officer_role"
                        required
                        label={t('Assigned role')}
                        value={assignedRole}
                        onChange={(value) =>
                            setData((current) => ({
                                ...current,
                                officer_role: value,
                                officer_id: '',
                            }))
                        }
                        options={mappedRoles.map((role) => ({
                            value: role.name,
                            label: role.name,
                        }))}
                        placeholder={t('Select a role')}
                        error={errors.officer_role}
                    />
                    <Select2Field
                        id="officer_id"
                        required
                        label={t('Assigned user')}
                        value={data.officer_id}
                        onChange={(value) => setData('officer_id', value)}
                        options={assignedOfficers.map((officer) => ({
                            value: String(officer.id),
                            label: officer.name,
                        }))}
                        placeholder={
                            assignedRole
                                ? t('Select a user')
                                : t('Select a role first')
                        }
                        error={errors.officer_id}
                    />
                </>
            )}
            {data.project_id &&
                assignedRole &&
                assignedOfficers.length === 0 && (
                    <p
                        role="alert"
                        className="text-sm text-destructive sm:col-span-2"
                    >
                        {t(
                            'No active project user is available for this category and location.',
                        )}
                    </p>
                )}
        </>
    );
}
