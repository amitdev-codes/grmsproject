import { useState } from 'react';
import {
    Bar,
    BarChart,
    Cell,
    Legend,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

export const CHART_COLORS = [
    '#2563eb',
    '#16a34a',
    '#dc2626',
    '#d97706',
    '#7c3aed',
    '#0891b2',
    '#db2777',
    '#65a30d',
    '#ea580c',
    '#4f46e5',
    '#0d9488',
    '#b91c1c',
];

interface NameCount {
    name: string;
    count: number;
}

const tooltipStyle = {
    backgroundColor: 'var(--popover)',
    border: '1px solid var(--border)',
    borderRadius: '6px',
    color: 'var(--popover-foreground)',
    fontWeight: 600,
};

const tooltipLabelStyle = {
    color: 'var(--popover-foreground)',
    fontWeight: 700,
};

const tooltipItemStyle = {
    color: 'var(--popover-foreground)',
    fontWeight: 600,
};

/** Doughnut chart for a name/count breakdown (e.g. districts). */
export function DoughnutChart({ data }: { data: NameCount[] }) {
    const chartData = (data ?? []).map((d) => ({
        name: d.name,
        count: d.count,
    }));
    const [chartWidth, setChartWidth] = useState(0);
    const showSliceLabels = chartWidth >= 480;

    return (
        <div className="h-[clamp(260px,82vw,340px)] w-full min-w-0">
            <ResponsiveContainer
                width="100%"
                height="100%"
                onResize={(width) => setChartWidth(width)}
            >
                <PieChart>
                    <Pie
                        data={chartData}
                        dataKey="count"
                        nameKey="name"
                        cx="50%"
                        cy="45%"
                        innerRadius={55}
                        outerRadius={85}
                        paddingAngle={1}
                        label={
                            showSliceLabels
                                ? {
                                      fontSize: 11,
                                      fill: 'var(--foreground)',
                                      fontWeight: 700,
                                  }
                                : false
                        }
                    >
                        {chartData.map((entry, index) => (
                            <Cell
                                key={`slice-${entry.name}-${index}`}
                                fill={CHART_COLORS[index % CHART_COLORS.length]}
                            />
                        ))}
                    </Pie>
                    <Tooltip
                        contentStyle={tooltipStyle}
                        labelStyle={tooltipLabelStyle}
                        itemStyle={tooltipItemStyle}
                    />
                    <Legend
                        wrapperStyle={{
                            fontSize: 11,
                            paddingTop: 8,
                            fontWeight: 700,
                        }}
                        iconSize={10}
                    />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
}

/** Horizontal ranked bar — good for long labels (e.g. projects). */
export function RankedBar({
    data,
    valueKey = 'count',
}: {
    data: unknown[];
    valueKey?: string;
}) {
    const records = (data ?? []) as Record<string, unknown>[];
    const chartData = records.map((d) => ({
        name:
            String(d.name ?? '').length > 22
                ? `${String(d.name).slice(0, 22)}…`
                : String(d.name ?? ''),
        value: Number(d[valueKey] ?? 0),
    }));

    return (
        <div className="h-[clamp(260px,76vw,300px)] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart
                    data={chartData}
                    layout="vertical"
                    margin={{ left: 8, right: 16 }}
                >
                    <XAxis
                        type="number"
                        stroke="#888888"
                        fontSize={11}
                        allowDecimals={false}
                    />
                    <YAxis
                        type="category"
                        dataKey="name"
                        width={140}
                        stroke="#888888"
                        fontSize={11}
                        tick={{ fill: 'var(--foreground)', fontWeight: 700 }}
                        tickLine={false}
                        axisLine={false}
                    />
                    <Tooltip
                        contentStyle={tooltipStyle}
                        labelStyle={tooltipLabelStyle}
                        itemStyle={tooltipItemStyle}
                    />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                        {chartData.map((entry, index) => (
                            <Cell
                                key={`bar-${entry.name}-${index}`}
                                fill={CHART_COLORS[index % CHART_COLORS.length]}
                            />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}

/** Vertical bar with per-bar colours and 75° angled labels (categories). */
export function CategoryBar({ data }: { data: NameCount[] }) {
    const chartData = (data ?? []).map((d) => ({
        name: d.name,
        count: d.count,
    }));
    const [chartWidth, setChartWidth] = useState(0);
    const isNarrowChart = chartWidth < 480;

    return (
        <div
            className="w-full min-w-0"
            style={{
                height: isNarrowChart
                    ? Math.max(270, chartData.length * 36)
                    : 'clamp(270px, 78vw, 320px)',
            }}
        >
            <ResponsiveContainer
                width="100%"
                height="100%"
                onResize={(width) => setChartWidth(width)}
            >
                <BarChart
                    data={chartData}
                    layout={isNarrowChart ? 'vertical' : 'horizontal'}
                    margin={
                        isNarrowChart
                            ? { left: 4, right: 12 }
                            : { bottom: 80 }
                    }
                >
                    {isNarrowChart ? (
                        <>
                            <XAxis
                                type="number"
                                stroke="#888888"
                                fontSize={10}
                                allowDecimals={false}
                            />
                            <YAxis
                                type="category"
                                dataKey="name"
                                width={130}
                                stroke="#888888"
                                fontSize={9}
                                tick={{
                                    fill: 'var(--foreground)',
                                    fontWeight: 700,
                                }}
                            />
                        </>
                    ) : (
                        <>
                            <XAxis
                                dataKey="name"
                                stroke="#888888"
                                fontSize={10}
                                interval={0}
                                angle={-75}
                                textAnchor="end"
                                height={80}
                                tick={{
                                    fill: 'var(--foreground)',
                                    fontWeight: 700,
                                }}
                            />
                            <YAxis
                                stroke="#888888"
                                fontSize={11}
                                allowDecimals={false}
                            />
                        </>
                    )}
                    <Tooltip
                        contentStyle={tooltipStyle}
                        labelStyle={tooltipLabelStyle}
                        itemStyle={tooltipItemStyle}
                    />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                        {chartData.map((entry, index) => (
                            <Cell
                                key={`cat-${entry.name}-${index}`}
                                fill={CHART_COLORS[index % CHART_COLORS.length]}
                            />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
