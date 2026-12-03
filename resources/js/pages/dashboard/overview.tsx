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

    return (
        <div className="h-[clamp(280px,85vw,350px)] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ bottom: 90 }}>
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
                        tick={{ fill: 'var(--foreground)', fontWeight: 700 }}
                    />
                    <YAxis
                        stroke="#888888"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                    />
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
                    <Bar dataKey="total" radius={[4, 4, 0, 0]}>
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
