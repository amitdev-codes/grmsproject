// utils/case-value.ts
export function makeCaseValue(
    caseManagement: Record<string, unknown> | null | undefined,
) {
    return (field: string): string => {
        const value = caseManagement ? caseManagement[field] : null;

        if (Array.isArray(value)) return value.join(',');
        if (typeof value === 'boolean') return value ? '1' : '0';

        return value == null ? '' : String(value);
    };
}
