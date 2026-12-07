import {
    BarChart,
    Bar,
    PieChart,
    Pie,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
} from 'recharts';
import {
    AXIS_TICK,
    TOOLTIP_PROPS,
} from '../../../constants/landing-page/chart-styles';
import { useI18n } from '../../../pages/site-shared';
import type { ProjectCountRow } from '../../../types/report';
import { withColors } from '../../../utils/landing-page/chart-data';
import { ChartCard } from './chart-card';

export function ProjectCharts({
    projectCountByRegionData,
    totalPending,
    totalResolved,
}: {
    projectCountByRegionData: ProjectCountRow[];
    totalPending: number;
    totalResolved: number;
}) {
    const { t } = useI18n();
    const projectCountChartData = withColors(projectCountByRegionData);

    const overallTotalsData = [
        { name: t.chart.pending, value: totalPending },
        { name: t.chart.statusResolved, value: totalResolved },
    ];
    const overallTotalsChartData = [
        { ...overallTotalsData[0], fill: 'var(--accent)' },
        { ...overallTotalsData[1], fill: 'var(--resolved)' },
    ];

    return (
        <div className="grid gap-5 pt-2 md:grid-cols-2">
            <ChartCard
                title={t.chart.projectsByRegion}
                data={projectCountByRegionData}
                fileName="project-by-region"
            >
                <div style={{ width: '100%', height: 280 }}>
                    <ResponsiveContainer>
                        <BarChart data={projectCountChartData}>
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
                                allowDecimals={false}
                                tick={AXIS_TICK}
                            />
                            <Tooltip
                                {...TOOLTIP_PROPS}
                                labelFormatter={(_, payload) =>
                                    payload?.[0]?.payload?.fullName || ''
                                }
                            />
                            <Bar
                                dataKey="count"
                                name={t.chart.projects}
                                radius={[3, 3, 0, 0]}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </ChartCard>

            <ChartCard
                title={t.chart.overallTotals}
                data={overallTotalsData}
                fileName="project-overall-totals"
            >
                <div
                    className="relative"
                    style={{ width: '100%', height: 280 }}
                >
                    <ResponsiveContainer>
                        <PieChart>
                            <Pie
                                data={overallTotalsChartData}
                                dataKey="value"
                                nameKey="name"
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={85}
                                paddingAngle={2}
                                label={({ name, value, x, y, textAnchor }) => (
                                    <text
                                        x={x}
                                        y={y}
                                        fill="var(--text-primary)"
                                        textAnchor={textAnchor}
                                        fontSize={11}
                                        fontWeight={700}
                                    >
                                        {`${name}: ${value}`}
                                    </text>
                                )}
                                labelLine={false}
                            />
                            <Tooltip {...TOOLTIP_PROPS} />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                        <span
                            className="text-2xl font-bold"
                            style={{ color: 'var(--text-primary)' }}
                        >
                            {totalPending + totalResolved}
                        </span>
                        <span
                            className="text-[10px] uppercase"
                            style={{ color: 'var(--text-secondary)' }}
                        >
                            {t.chart.total}
                        </span>
                    </div>
                </div>
            </ChartCard>
        </div>
    );
}
