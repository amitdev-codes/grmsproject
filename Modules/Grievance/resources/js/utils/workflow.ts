// Modules/Grievance/resources/js/utils/workflow.ts
import type { InvestigationActivity } from '../types/grievance';

export function hasWorkflowValue(value: unknown): boolean {
    if (value === null || value === undefined) {
        return false;
    }

    if (typeof value === 'string') {
        return value.trim() !== '';
    }

    if (Array.isArray(value)) {
        return value.some(hasWorkflowValue);
    }

    if (typeof value === 'object') {
        return Object.values(value).some(hasWorkflowValue);
    }

    return true;
}

export function isInvestigationActivity(
    value: unknown,
): value is InvestigationActivity {
    return (
        typeof value === 'object' &&
        value !== null &&
        'description' in value &&
        typeof value.description === 'string' &&
        'date' in value &&
        typeof value.date === 'string'
    );
}
