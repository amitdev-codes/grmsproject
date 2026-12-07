import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts';
import {
    AXIS_TICK,
    TOOLTIP_PROPS,
    legendStyle,
} from '../../../constants/landing-page/chart-styles';
import { useI18n } from '../../../pages/site-shared';
import type { MonthlyRow, NamedValue } from '../../../types/report';
import { withColors } from '../../../utils/landing-page/chart-data';
import { ChartCard } from './chart-card';

export function ChannelsCharts({
    monthlyData,
    channelData,
}: {
    monthlyData: MonthlyRow[];
    channelData: NamedValue[];
}) {
    const { t } = useI18n();
    const channelChartData = withColors(channelData);

    return (
        <div className="grid gap-5 pt-2 md:grid-cols-2">
            <ChartCard
                title={`${t.chart.legendReceived} / ${t.chart.legendResolved} — ${t.chart.monthByMonth}`}
                data={monthlyData}
                fileName="report-by-month"
            >
                <div style={{ width: '100%', height: 280 }}>
                    <ResponsiveContainer>
                        <BarChart data={monthlyData} barGap={6}>
                            <XAxis
                                dataKey="month"
                                stroke="var(--text-secondary)"
                                fontSize={12}
                                tickLine={false}
                                axisLine={{ stroke: 'var(--border)' }}
                                tick={AXIS_TICK}
                            />
                            <YAxis
                                stroke="var(--text-secondary)"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                                tick={AXIS_TICK}
                            />
                            <Tooltip {...TOOLTIP_PROPS} />
                            <Legend wrapperStyle={legendStyle(13)} />
                            <Bar
                                dataKey="received"
                                name={t.chart.legendReceived}
                                fill="var(--accent)"
                                radius={[4, 4, 0, 0]}
                            />
                            <Bar
                                dataKey="resolved"
                                name={t.chart.legendResolved}
                                fill="var(--resolved)"
                                radius={[4, 4, 0, 0]}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </ChartCard>

            <ChartCard
                title={t.chart.complaintsByChannel}
                data={channelData}
                fileName="report-by-channel"
            >
                <div style={{ width: '100%', height: 280 }}>
                    <ResponsiveContainer>
                        <BarChart
                            data={channelChartData}
                            layout="vertical"
                            margin={{ left: 10 }}
                        >
                            <XAxis
                                type="number"
                                stroke="var(--text-secondary)"
                                fontSize={12}
                                tick={AXIS_TICK}
                            />
                            <YAxis
                                type="category"
                                dataKey="name"
                                width={100}
                                stroke="var(--text-secondary)"
                                fontSize={11}
                                tick={AXIS_TICK}
                            />
                            <Tooltip {...TOOLTIP_PROPS} />
                            <Bar
                                dataKey="value"
                                name={t.chart.complaints}
                                radius={[0, 4, 4, 0]}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </ChartCard>
        </div>
    );
}
