// utils/payload.ts
export function buildWorkflowPayload(wd: Record<string, string>) {
    const listValue = (value: string | undefined) =>
        (value ?? '').split(',').filter(Boolean);

    return {
        ...wd,
        recommendations: listValue(wd.recommendations),
    };
}
