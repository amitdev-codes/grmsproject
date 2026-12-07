// hooks/use-assignment-options.ts
import type {
    LookupOption,
    OfficerOption,
    SectionOption,
} from '../Lookup/lookup';
import type {
    WorkflowFormValues,
    WorkflowStep,
} from '../types/grievance';

interface Args {
    data: Pick<
        WorkflowFormValues,
        'division_id' | 'section_id' | 'office_id' | 'officer_role'
    >;
    divisions: LookupOption[];
    sections: SectionOption[];
    officers: OfficerOption[];
    offices: LookupOption[];
    workflowStep: WorkflowStep | null;
}

const toOptions = (items: LookupOption[]) =>
    items.map((i) => ({ value: String(i.id), label: i.name }));

export function useAssignmentOptions({
    data,
    divisions,
    sections,
    officers,
    offices,
    workflowStep,
}: Args) {
    const divisionOptions = toOptions(divisions);

    const sectionOptions = sections
        .filter(
            (s) =>
                !data.division_id || s.division_id === Number(data.division_id),
        )
        .map((s) => ({ value: String(s.id), label: s.name }));

    const investigatorOptions = officers
        .filter(
            (o) =>
                (!data.division_id ||
                    o.division_id === null ||
                    o.division_id === Number(data.division_id)) &&
                (!data.section_id ||
                    o.section_id === null ||
                    o.section_id === Number(data.section_id)),
        )
        .map((o) => ({ value: String(o.id), label: o.name }));

    const availableOffices =
        workflowStep?.role_name === 'Communication Officer'
            ? offices.filter((o) => o.name === 'Consultant')
            : offices;
    const officeOptions = toOptions(availableOffices);

    const officeUsers = officers.filter(
        (o) => String(o.office_id ?? '') === data.office_id,
    );
    const officerRoleOptions = [
        ...new Set(officeUsers.flatMap((o) => o.roles)),
    ].map((role) => ({
        value: role,
        label: role,
    }));
    const officeRoleUsers = officeUsers
        .filter((o) => o.roles.includes(data.officer_role))
        .map((o) => ({ value: String(o.id), label: o.name }));

    return {
        divisionOptions,
        sectionOptions,
        investigatorOptions,
        officeOptions,
        officerRoleOptions,
        officeRoleUsers,
    };
}

export type AssignmentOptions = ReturnType<typeof useAssignmentOptions>;
