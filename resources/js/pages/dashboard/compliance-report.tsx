import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    ResponsiveContainer,
    Tooltip,
    LineChart,
    Line,
    CartesianGrid,
    Legend,
} from 'recharts';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { useTranslation } from '@/hooks/use-translation';
import { ChartControls } from './chart-controls';

interface ComplianceRow {
    month: string;
    resolved: number;
    total: number;
    rate: number;
}

export function ComplianceReport({ data }: { data: ComplianceRow[] }) {
    const { t } = useTranslation();
    const chartData = (data ?? []).map((d) => ({
        month: d.month,
        resolved: d.resolved,
        total: d.total,
        rate: d.rate,
    }));

    return (
        <Card className="col-span-1 gap-3 py-3">
            <CardHeader>
                <CardTitle>
                    {t('menu.monthly_compliance') ||
                        'Monthly Compliance Reports'}
                </CardTitle>
                <CardDescription>
                    {t('menu.compliance_desc') || 'Resolution rate per month'}
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-6">
                    <div>
                        <h4 className="mb-2 text-sm font-medium">
                            {t('menu.resolved_vs_total') || 'Resolved vs Total'}
                        </h4>
                        <ChartControls
                            title="Monthly resolved vs total"
                            data={chartData}
                        >
                            <div className="h-[clamp(220px,64vw,250px)] w-full min-w-0">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={chartData}>
                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            stroke="#e2e8f0"
                                        />
                                        <XAxis
                                            dataKey="month"
                                            stroke="#64748b"
                                            fontSize={11}
                                            tickLine={false}
                                            tick={{
                                                fill: 'var(--foreground)',
                                                fontWeight: 700,
                                            }}
                                        />
                                        <YAxis
                                            stroke="#64748b"
                                            fontSize={11}
                                            tickLine={false}
                                        />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor:
                                                    'var(--popover)',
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
                                        <Legend
                                            verticalAlign="top"
                                            height={30}
                                            iconType="circle"
                                            wrapperStyle={{
                                                fontSize: 12,
                                                color: 'var(--foreground)',
                                                fontWeight: 700,
                                            }}
                                        />
                                        <Bar
                                            dataKey="resolved"
                                            name="Resolved"
                                            fill="#22c55e"
                                            radius={[4, 4, 0, 0]}
                                        />
                                        <Bar
                                            dataKey="total"
                                            name="Total"
                                            fill="#38bdf8"
                                            radius={[4, 4, 0, 0]}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </ChartControls>
                    </div>
                    <div>
                        <h4 className="mb-2 text-sm font-medium">
                            {t('menu.compliance_rate') || 'Compliance Rate (%)'}
                        </h4>
                        <ChartControls
                            title="Monthly compliance rate"
                            data={chartData}
                        >
                            <div className="h-[clamp(220px,64vw,250px)] w-full min-w-0">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={chartData}>
                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            stroke="#e2e8f0"
                                        />
                                        <XAxis
                                            dataKey="month"
                                            stroke="#64748b"
                                            fontSize={11}
                                            tickLine={false}
                                            tick={{
                                                fill: 'var(--foreground)',
                                                fontWeight: 700,
                                            }}
                                        />
                                        <YAxis
                                            stroke="#64748b"
                                            fontSize={11}
                                            tickLine={false}
                                            domain={[0, 100]}
                                        />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor:
                                                    'var(--popover)',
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
                                        <Line
                                            type="monotone"
                                            dataKey="rate"
                                            name="Compliance rate"
                                            stroke="#f97316"
                                            strokeWidth={3}
                                            dot={{
                                                r: 4,
                                                fill: '#f97316',
                                                stroke: '#ffffff',
                                                strokeWidth: 2,
                                            }}
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </ChartControls>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
