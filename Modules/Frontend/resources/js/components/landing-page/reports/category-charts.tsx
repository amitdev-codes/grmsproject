import {
    BarChart,
    Bar,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
} from 'recharts';
import { AXIS_TICK, TOOLTIP_PROPS } from '../../../constants/landing-page/chart-styles';
import { useI18n } from '../../../pages/site-shared';
import type { MonthlyRow, NamedValue } from '../../../types/report';
import { withColors } from '../../../utils/landing-page/chart-data';
import { ChartCard } from './chart-card';

export function CategoryCharts({
                                   cumulativeData,
                                   categoryData,
                               }: {
    cumulativeData: MonthlyRow[];
    categoryData: NamedValue[];
}) {
    const { t } = useI18n();
    const categoryChartData = withColors(categoryData);

    return (
        <div className="grid gap-5 pt-2 md:grid-cols-2">
            <ChartCard
                title={t.chart.trendHeading}
                data={cumulativeData}
                fileName="report-by-year"
            >
                <div style={{ width: '100%', height: 280 }}>
                    <ResponsiveContainer>
                        <AreaChart data={cumulativeData}>
                            <defs>
                                <linearGradient
                                    id="receivedFill"
                                    x1="0"
                                    y1="0"
                                    x2="0"
                                    y2="1"
                                >
                                    <stop
                                        offset="0%"
                                        stopColor="var(--text-secondary)"
                                        stopOpacity={0.35}
                                    />
                                    <stop
                                        offset="100%"
                                        stopColor="var(--text-secondary)"
                                        stopOpacity={0}
                                    />
                                </linearGradient>
                                <linearGradient
                                    id="resolvedFill"
                                    x1="0"
                                    y1="0"
                                    x2="0"
                                    y2="1"
                                >
                                    <stop
                                        offset="0%"
                                        stopColor="var(--resolved)"
                                        stopOpacity={0.4}
                                    />
                                    <stop
                                        offset="100%"
                                        stopColor="var(--resolved)"
                                        stopOpacity={0}
                                    />
                                </linearGradient>
                            </defs>
                            <XAxis
                                dataKey="month"
                                stroke="var(--text-secondary)"
                                fontSize={11}
                                tickLine={false}
                                axisLine={{ stroke: 'var(--border)' }}
                                tick={AXIS_TICK}
                            />
                            <YAxis
                                stroke="var(--text-secondary)"
                                fontSize={11}
                                tickLine={false}
                                axisLine={false}
                                tick={AXIS_TICK}
                            />
                            <Tooltip {...TOOLTIP_PROPS} />
                            <Area
                                type="monotone"
                                dataKey="received"
                                name={t.chart.legendReceived}
                                stroke="var(--text-secondary)"
                                fill="url(#receivedFill)"
                                strokeWidth={2}
                            />
                            <Area
                                type="monotone"
                                dataKey="resolved"
                                name={t.chart.legendResolved}
                                stroke="var(--resolved)"
                                fill="url(#resolvedFill)"
                                strokeWidth={2}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </ChartCard>

            <ChartCard
                title={t.chart.complaintsByCategory}
                data={categoryData}
                fileName="report-by-category"
            >
                <div style={{ width: '100%', height: 320 }}>
                    <ResponsiveContainer>
                        <BarChart
                            data={categoryChartData}
                            margin={{ bottom: 70 }}
                        >
                            <XAxis
                                dataKey="name"
                                stroke="var(--text-secondary)"
                                fontSize={10}
                                interval={0}
                                angle={-35}
                                textAnchor="end"
                                height={70}
                                tick={AXIS_TICK}
                            />
                            <YAxis
                                stroke="var(--text-secondary)"
                                fontSize={11}
                                tick={AXIS_TICK}
                            />
                            <Tooltip {...TOOLTIP_PROPS} />
                            <Bar
                                dataKey="value"
                                name={t.chart.complaints}
                                radius={[4, 4, 0, 0]}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </ChartCard>
        </div>
    );
}
