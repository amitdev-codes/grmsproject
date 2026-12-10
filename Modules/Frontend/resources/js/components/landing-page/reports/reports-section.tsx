import { Accordion } from '@/components/ui/accordion';
import { BarChart3 } from 'lucide-react';
import { useReportData } from '../../../hooks/landing-page/use-report-data';
import { useI18n } from '../../../pages/site-shared';
import { CategoryCharts } from './category-charts';
import { ChannelsCharts } from './channels-charts';
import { ProjectCharts } from './project-charts';
import { RegionCharts } from './region-charts';
import { ReportPanel } from './report-panel';

export function ReportsSection() {
    const { t } = useI18n();
    const {
        monthlyData,
        cumulativeData,
        channelData,
        categoryData,
        regionBarData,
        projectCountByRegionData,
        totalPending,
        totalResolved,
    } = useReportData();

    return (
        <section
            className="border-y"
            style={{
                borderColor: 'var(--border)',
                background: 'var(--bg-raised)',
            }}
        >
            <div className="mx-auto max-w-7xl px-4 py-14 3xl:px-8 3xl:py-20">
                <div className="mb-1 flex items-center justify-center gap-3 3xl:gap-5">
                    <span
                        className="flex h-10 w-10 items-center justify-center rounded-xl shadow-sm 3xl:h-14 3xl:w-14"
                        style={{
                            background:
                                'linear-gradient(135deg, var(--accent), var(--accent-dark))',
                            color: '#fff',
                        }}
                    >
                        <BarChart3 className="h-5 w-5 3xl:h-7 3xl:w-7" />
                    </span>
                    <h2 className="font-display text-2xl font-semibold md:text-3xl 3xl:text-4xl">
                        {t.chart.heading}
                    </h2>
                </div>
                <p
                    className="mb-8 text-center text-sm 3xl:mb-12"
                    style={{ color: 'var(--text-secondary)' }}
                >
                    {t.chart.sub}
                </p>

                <Accordion
                    type="multiple"
                    defaultValue={[
                        'channels',
                        'category',
                        'regions',
                        'projects',
                    ]}
                    className="space-y-3"
                >
                    <ReportPanel
                        value="channels"
                        title={t.chart.reportByChannels}
                    >
                        <ChannelsCharts
                            monthlyData={monthlyData}
                            channelData={channelData}
                        />
                    </ReportPanel>
                    <ReportPanel
                        value="category"
                        title={t.chart.reportByCategory}
                    >
                        <CategoryCharts
                            cumulativeData={cumulativeData}
                            categoryData={categoryData}
                        />
                    </ReportPanel>
                    <ReportPanel
                        value="regions"
                        title={t.chart.reportByRegions}
                    >
                        <RegionCharts regionBarData={regionBarData} />
                    </ReportPanel>
                    <ReportPanel
                        value="projects"
                        title={t.chart.reportByProjects}
                    >
                        <ProjectCharts
                            projectCountByRegionData={projectCountByRegionData}
                            totalPending={totalPending}
                            totalResolved={totalResolved}
                        />
                    </ReportPanel>
                </Accordion>

                <p
                    className="mt-6 text-center text-xs"
                    style={{ color: 'var(--text-secondary)' }}
                >
                    {t.chart.note}
                </p>
            </div>
        </section>
    );
}
