export interface LookupOption {
    id: number;
    name: string;
    code?: string;
}
export interface CategoryOption {
    id: number;
    name_en: string;
    name_st: string;
    division_id: number | null;
    is_sensitive: boolean;
}
export interface ChannelOption {
    id: number;
    code: string;
    name: string;
}
export interface DistrictOption {
    id: number;
    name: string;
}
export interface SectionOption {
    id: number;
    name: string;
    division_id: number;
}
export interface OfficerOption {
    id: number;
    name: string;
    office_id: number | null;
    office_name: string | null;
    roles: string[];
    role_codes: string[];
    division_id: number | null;
    section_id: number | null;
    district_id: number | null;
    project_id: number | null;
}
