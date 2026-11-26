// utils/payload.ts
export function buildWorkflowPayload(wd: Record<string, string>) {
    return {
        ...wd,
        investigation_strategy: wd.investigation_strategy
            .split(',')
            .filter(Boolean),
        recommendations: wd.recommendations.split(',').filter(Boolean),
    };
}
