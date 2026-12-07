const textPrimary = 'var(--text-primary)';

export const AXIS_TICK = { fill: textPrimary, fontWeight: 700 };

export const TOOLTIP_PROPS = {
    contentStyle: {
        background: 'var(--bg-page)',
        border: '1px solid var(--border)',
        borderRadius: 6,
        color: textPrimary,
        fontSize: 13,
        fontWeight: 600,
    },
    labelStyle: { color: textPrimary, fontWeight: 700 },
    itemStyle: { color: textPrimary, fontWeight: 600 },
};

export const legendStyle = (fontSize: number) => ({
    fontSize,
    color: textPrimary,
    fontWeight: 700,
});
