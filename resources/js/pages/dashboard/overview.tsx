import { useState } from 'react';
import {
    Bar,
    BarChart,
    Cell,
    ResponsiveContainer,
    XAxis,
    YAxis,
    Tooltip,
} from 'recharts';

interface TrendData {
    month?: string;
    name?: string;
    count?: number;
    total?: number;
}

export function Overview({ data }: { data: TrendData[] }) {
    const chartData = (data ?? []).map((d) => ({
        name: d.month ?? d.name ?? '',
        total: d.count ?? d.total ?? 0,
    }));
    const [chartWidth, setChartWidth] = useState(0);
    const isNarrowChart = chartWidth < 480;

    return (
        <div
            className="w-full min-w-0"
            style={{
                height: isNarrowChart
                    ? Math.max(280, chartData.length * 36)
                    : 'clamp(280px, 85vw, 350px)',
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
                            : { bottom: 90 }
                    }
                >
                    {isNarrowChart ? (
                        <>
                            <XAxis
                                type="number"
                                stroke="#888888"
                                fontSize={10}
                                allowDecimals={false}
                                tickLine={false}
                                axisLine={false}
                            />
                            <YAxis
                                type="category"
                                dataKey="name"
                                width={140}
                                stroke="#888888"
                                fontSize={9}
                                tickLine={false}
                                axisLine={false}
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
                                angle={-60}
                                textAnchor="end"
                                height={90}
                                tickLine={false}
                                axisLine={false}
                                tick={{
                                    fill: 'var(--foreground)',
                                    fontWeight: 700,
                                }}
                            />
                            <YAxis
                                stroke="#888888"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                            />
                        </>
                    )}
                    <Tooltip
                        contentStyle={{
                            backgroundColor: 'var(--popover)',
                            border: '1px solid var(--border)',
                            borderRadius: '6px',
                            color: 'var(--popover-foreground)',
                            fontWeight: 600,
                        }}
                        labelStyle={{
                            color: 'var(--popover-foreground)',
                            fontWeight: 700,
                        }}
                        itemStyle={{
                            color: 'var(--popover-foreground)',
                            fontWeight: 600,
                        }}
                    />
                    <Bar
                        dataKey="total"
                        radius={
                            isNarrowChart ? [0, 4, 4, 0] : [4, 4, 0, 0]
                        }
                    >
                        {chartData.map((entry, index) => (
                            <Cell
                                key={`bar-${entry.name}-${index}`}
                                fill={
                                    [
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
                                    ][index % 10]
                                }
                            />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
