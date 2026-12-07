export type MonthlyRow = { month: string; received: number; resolved: number };
export type NamedValue = { name: string; value: number };
export type RegionRow = {
    name: string;
    fullName: string;
    received: number;
    resolved: number;
    pending: number;
};
export type ProjectCountRow = { name: string; fullName: string; count: number };
