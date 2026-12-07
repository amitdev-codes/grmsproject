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

interface ChannelData {
    name: string;
    count: number;
}

export function RecentSales({ data }: { data: ChannelData[] }) {
    const chartData = (data ?? []).map((c) => ({
        name: c.name,
        count: c.count,
    }));
    const [chartWidth, setChartWidth] = useState(0);
    const isNarrowChart = chartWidth < 480;

    return (
        <div
            className="w-full min-w-0"
            style={{
                height: isNarrowChart
                    ? Math.max(240, chartData.length * 36)
                    : 'clamp(240px, 72vw, 280px)',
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
                            : { bottom: 60 }
                    }
                >
                    {isNarrowChart ? (
                        <>
                            <XAxis
                                type="number"
                                stroke="#888888"
                                fontSize={10}
                                tickLine={false}
                                axisLine={false}
                                allowDecimals={false}
                            />
                            <YAxis
                                type="category"
                                dataKey="name"
                                width={130}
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
                                angle={-35}
                                textAnchor="end"
                                height={60}
                                tick={{
                                    fill: 'var(--foreground)',
                                    fontWeight: 700,
                                }}
                            />
                            <YAxis
                                stroke="#888888"
                                fontSize={11}
                                tickLine={false}
                                axisLine={false}
                                allowDecimals={false}
                            />
                        </>
                    )}
                    <Tooltip
                        contentStyle={{
                            backgroundColor: 'var(--popover)',
                            border: '1px solid var(--border)',
                            borderRadius: '8px',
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
                        dataKey="count"
                        radius={
                            isNarrowChart ? [0, 4, 4, 0] : [4, 4, 0, 0]
                        }
                    >
                        {chartData.map((entry, index) => (
                            <Cell
                                key={`channel-${entry.name}-${index}`}
                                fill={
                                    [
                                        '#2563eb',
                                        '#16a34a',
                                        '#f97316',
                                        '#8b5cf6',
                                    ][index % 4]
                                }
                            />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
