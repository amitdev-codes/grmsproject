import {
    BarChart,
    Bar,
    PieChart,
    Pie,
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
import type { RegionRow } from '../../../types/report';
import { withColors } from '../../../utils/landing-page/chart-data';
import { ChartCard } from './chart-card';

export function RegionCharts({
    regionBarData,
}: {
    regionBarData: RegionRow[];
}) {
    const { t } = useI18n();
    const regionPieData = withColors(regionBarData);

    return (
        <div className="grid gap-5 pt-2 md:grid-cols-2">
            <ChartCard
                title={t.chart.grievancesByDistrict}
                data={regionBarData}
                fileName="report-by-region"
            >
                <div style={{ width: '100%', height: 280 }}>
                    <ResponsiveContainer>
                        <PieChart>
                            <Pie
                                data={regionPieData}
                                dataKey="received"
                                nameKey="fullName"
                                cx="50%"
                                cy="50%"
                                outerRadius={85}
                                label={{
                                    fontSize: 10,
                                    fill: 'var(--text-primary)',
                                    fontWeight: 700,
                                }}
                            />
                            <Tooltip {...TOOLTIP_PROPS} />
                            <Legend wrapperStyle={legendStyle(11)} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </ChartCard>

            <ChartCard
                title={t.chart.pendingVsResolved}
                data={regionBarData}
                fileName="report-by-region-status"
            >
                <div style={{ width: '100%', height: 280 }}>
                    <ResponsiveContainer>
                        <BarChart data={regionBarData} barGap={4}>
                            <XAxis
                                dataKey="name"
                                stroke="var(--text-secondary)"
                                fontSize={10}
                                tickLine={false}
                                tick={AXIS_TICK}
                            />
                            <YAxis
                                stroke="var(--text-secondary)"
                                fontSize={10}
                                tickLine={false}
                                axisLine={false}
                                tick={AXIS_TICK}
                            />
                            <Tooltip
                                {...TOOLTIP_PROPS}
                                labelFormatter={(_, payload) =>
                                    payload?.[0]?.payload?.fullName || ''
                                }
                            />
                            <Legend wrapperStyle={legendStyle(12)} />
                            <Bar
                                dataKey="pending"
                                name={t.chart.pending}
                                fill="var(--accent)"
                                radius={[3, 3, 0, 0]}
                            />
                            <Bar
                                dataKey="resolved"
                                name={t.chart.statusResolved}
                                fill="var(--resolved)"
                                radius={[3, 3, 0, 0]}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </ChartCard>
        </div>
    );
}
