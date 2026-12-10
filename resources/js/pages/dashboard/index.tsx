import { router, usePage } from '@inertiajs/react';
import {
    BarChart3,
    CheckCircle2,
    Clock3,
    FileText,
    LayoutDashboard,
    Minus,
    PieChart as PieChartIcon,
    Plus,
    Sparkles,
    TrendingUp,
} from 'lucide-react';
import { useState } from 'react';
import {
    Cell,
    Legend,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
} from 'recharts';
import IndexLayout from '@/components/index-layout';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTranslation } from '@/hooks/use-translation';
import type { SharedData } from '@/types/shared-data';
import { route } from 'ziggy-js';
import { ChartControls, ChartDownload } from './chart-controls';
import { ComplianceReport } from './compliance-report';
import { Heatmap } from './heatmap';
import { CategoryBar, DoughnutChart, RankedBar } from './mini-charts';
import { Overview } from './overview';
import { RecentSales } from './recent-sales';

interface DashboardData {
    summary: {
        total: number;
        resolved: number;
        pending: number;
        closed: number;
        rejected: number;
        escalated: number;
        in_progress: number;
        resolution_rate: number;
    };
    complainant_acceptance: {
        accepted: number;
        not_accepted: number;
        pending_review: number;
    };
    monthly_trends: { month: string; count: number }[];
    by_issue_type: { name: string; count: number }[];
    by_region: { name: string; count: number }[];
    by_division: { name: string; count: number }[];
    by_channel: { name: string; count: number }[];
    projects: {
        name: string;
        district: string;
        total: number;
        resolved: number;
    }[];
    heatmap: { district: string; category: string; count: number }[];
    contractor_scores: {
        name: string;
        total: number;
        resolved: number;
        score: number;
    }[];
    resolution_levels: { level: number; count: number }[];
    compliance: {
        month: string;
        resolved: number;
        total: number;
        rate: number;
    }[];
    ai_summary_enabled: boolean;
}

export default function Dashboard() {
    const { t } = useTranslation();
    const [generatingSummary, setGeneratingSummary] = useState(false);
    const [overviewChartsCollapsed, setOverviewChartsCollapsed] =
        useState(false);
    const [projectChartsCollapsed, setProjectChartsCollapsed] = useState(false);
    const [analyticsChartsCollapsed, setAnalyticsChartsCollapsed] =
        useState(false);
    const page = usePage<SharedData>();
    const { flash } = page.props;
    const {
        summary,
        complainant_acceptance,
        by_issue_type,
        by_region,
        by_division,
        by_channel,
        projects,
        heatmap,
        compliance,
        ai_summary_enabled = false,
    } = usePage<SharedData & { dashboard: DashboardData }>().props.dashboard ??
    ({} as DashboardData);

    const projectCountByRegion = Object.entries(
        (projects ?? []).reduce<Record<string, number>>((acc, p) => {
            acc[p.district] = (acc[p.district] ?? 0) + 1;

            return acc;
        }, {}),
    )
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count);

    return (
        <IndexLayout title="dashboard">
            <div className="space-y-6">
                {/* Summary cards */}
                <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
                    <StatCard
                        title={t('menu.total_grievances') || 'Total Grievances'}
                        value={summary?.total ?? 0}
                        icon={BarChart3}
                        color="#2563eb"
                        background="#dbeafe"
                    />
                    <StatCard
                        title={t('menu.resolved') || 'Resolved'}
                        value={summary?.resolved ?? 0}
                        icon={CheckCircle2}
                        color="#15803d"
                        background="#dcfce7"
                    />
                    <StatCard
                        title={t('menu.pending') || 'Pending'}
                        value={summary?.pending ?? 0}
                        icon={Clock3}
                        color="#c2410c"
                        background="#ffedd5"
                    />
                    <StatCard
                        title={t('menu.in_progress') || 'In progress'}
                        value={summary?.in_progress ?? 0}
                        icon={TrendingUp}
                        color="#7c3aed"
                        background="#ede9fe"
                    />
                    <StatCard
                        title={t('Complainant accepted')}
                        value={complainant_acceptance?.accepted ?? 0}
                        icon={CheckCircle2}
                        color="#15803d"
                        background="#dcfce7"
                    />
                    <StatCard
                        title={t('Complainant not accepted')}
                        value={complainant_acceptance?.not_accepted ?? 0}
                        icon={Clock3}
                        color="#b91c1c"
                        background="#fee2e2"
                    />
                </div>

                <Tabs
                    defaultValue={
                        page.url.startsWith('/dashboard/reports')
                            ? 'reports'
                            : 'overview'
                    }
                    className="w-full overflow-hidden rounded-xl border border-border/70 bg-card shadow-sm"
                >
                    <TabsList className="grid h-auto w-full grid-cols-3 gap-1 rounded-none border-0 border-b border-border/70 bg-muted/20 p-2 shadow-none">
                        <TabsTrigger
                            value="overview"
                            className="group flex min-w-0 flex-col gap-1 rounded-md border border-transparent px-2 py-1.5 text-[11px] font-semibold text-muted-foreground transition-all data-[state=active]:border-border/70 data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-sm sm:min-h-10 sm:flex-row sm:items-center sm:justify-center sm:gap-2 sm:px-3 sm:text-sm"
                        >
                            <LayoutDashboard className="size-4 shrink-0 text-muted-foreground group-data-[state=active]:text-primary" />
                            <span className="flex items-center gap-1.5">
                                {t('menu.overview') || 'Overview'}
                                <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] leading-none font-semibold text-primary">
                                    {summary?.total ?? 0}
                                </span>
                            </span>
                        </TabsTrigger>
                        <TabsTrigger
                            value="analytics"
                            className="group flex min-w-0 flex-col gap-1 rounded-md border border-transparent px-2 py-1.5 text-[11px] font-semibold text-muted-foreground transition-all data-[state=active]:border-border/70 data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-sm sm:min-h-10 sm:flex-row sm:items-center sm:justify-center sm:gap-2 sm:px-3 sm:text-sm"
                        >
                            <BarChart3 className="size-4 shrink-0 text-muted-foreground group-data-[state=active]:text-primary" />
                            <span>{t('menu.analytics') || 'Analytics'}</span>
                        </TabsTrigger>
                        <TabsTrigger
                            value="reports"
                            className="group flex min-w-0 flex-col gap-1 rounded-md border border-transparent px-2 py-1.5 text-[11px] font-semibold text-muted-foreground transition-all data-[state=active]:border-border/70 data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-sm sm:min-h-10 sm:flex-row sm:items-center sm:justify-center sm:gap-2 sm:px-3 sm:text-sm"
                        >
                            <FileText className="size-4 shrink-0 text-muted-foreground group-data-[state=active]:text-primary" />
                            <span className="flex items-center gap-1.5">
                                {t('menu.reports') || 'Reports'}
                                <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] leading-none font-semibold text-primary">
                                    {(compliance ?? []).length}
                                </span>
                            </span>
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent
                        value="overview"
                        className="mt-0 space-y-4 p-3 sm:p-5"
                    >
                        <Card className="gap-0 py-0">
                            <CardHeader className="flex flex-row items-center justify-end px-3 py-1">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon-xs"
                                    aria-label={
                                        overviewChartsCollapsed
                                            ? 'Expand dashboard charts'
                                            : 'Collapse dashboard charts'
                                    }
                                    title={
                                        overviewChartsCollapsed
                                            ? 'Expand charts'
                                            : 'Collapse charts'
                                    }
                                    onClick={() =>
                                        setOverviewChartsCollapsed(
                                            (collapsed) => !collapsed,
                                        )
                                    }
                                >
                                    {overviewChartsCollapsed ? (
                                        <Plus />
                                    ) : (
                                        <Minus />
                                    )}
                                </Button>
                            </CardHeader>
                            {!overviewChartsCollapsed && (
                                <CardContent className="pt-0 pb-4">
                                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                                        <section className="min-w-0 rounded-md border p-3">
                                            <header className="mb-2 flex min-h-9 items-start justify-between gap-2">
                                                <div>
                                                    <CardTitle className="text-base">
                                                        {t(
                                                            'menu.recent_grievances',
                                                        ) ||
                                                            'Recent Grievances'}
                                                    </CardTitle>
                                                </div>
                                                <ChartDownload
                                                    title={t(
                                                        'Grievances by channel',
                                                    )}
                                                    data={by_channel ?? []}
                                                    chartId="dashboard-grievances-by-channel"
                                                />
                                            </header>
                                            <ChartControls
                                                title={t(
                                                    'Grievances by channel',
                                                )}
                                                data={by_channel ?? []}
                                                chartId="dashboard-grievances-by-channel"
                                                showToolbar={false}
                                            >
                                                <RecentSales
                                                    data={by_channel}
                                                />
                                            </ChartControls>
                                        </section>
                                        <section className="min-w-0 rounded-md border p-3">
                                            <header className="mb-2 flex min-h-9 items-start justify-between gap-2">
                                                <div>
                                                    <CardTitle className="flex items-center gap-2 text-base">
                                                        <PieChartIcon className="h-4 w-4 text-blue-600" />
                                                        {t('Grievance status')}
                                                    </CardTitle>
                                                </div>
                                                <ChartDownload
                                                    title={t(
                                                        'Grievance status',
                                                    )}
                                                    data={[
                                                        {
                                                            name:
                                                                t(
                                                                    'menu.pending',
                                                                ) || 'Pending',
                                                            value:
                                                                summary?.pending ??
                                                                0,
                                                        },
                                                        {
                                                            name:
                                                                t(
                                                                    'menu.resolved',
                                                                ) || 'Resolved',
                                                            value:
                                                                summary?.resolved ??
                                                                0,
                                                        },
                                                        {
                                                            name:
                                                                t(
                                                                    'menu.in_progress',
                                                                ) ||
                                                                'In progress',
                                                            value:
                                                                summary?.in_progress ??
                                                                0,
                                                        },
                                                        {
                                                            name:
                                                                t(
                                                                    'menu.closed',
                                                                ) || 'Closed',
                                                            value:
                                                                summary?.closed ??
                                                                0,
                                                        },
                                                        {
                                                            name:
                                                                t(
                                                                    'menu.rejected',
                                                                ) || 'Rejected',
                                                            value:
                                                                summary?.rejected ??
                                                                0,
                                                        },
                                                        {
                                                            name:
                                                                t(
                                                                    'menu.escalated',
                                                                ) ||
                                                                'Escalated',
                                                            value:
                                                                summary?.escalated ??
                                                                0,
                                                        },
                                                    ]}
                                                    chartId="dashboard-grievance-status"
                                                />
                                            </header>
                                            <ChartControls
                                                title={t('Grievance status')}
                                                data={[
                                                    {
                                                        name:
                                                            t('menu.pending') ||
                                                            'Pending',
                                                        value:
                                                            summary?.pending ??
                                                            0,
                                                    },
                                                    {
                                                        name:
                                                            t(
                                                                'menu.resolved',
                                                            ) || 'Resolved',
                                                        value:
                                                            summary?.resolved ??
                                                            0,
                                                    },
                                                    {
                                                        name:
                                                            t(
                                                                'menu.in_progress',
                                                            ) || 'In progress',
                                                        value:
                                                            summary?.in_progress ??
                                                            0,
                                                    },
                                                    {
                                                        name:
                                                            t('menu.closed') ||
                                                            'Closed',
                                                        value:
                                                            summary?.closed ??
                                                            0,
                                                    },
                                                    {
                                                        name:
                                                            t(
                                                                'menu.rejected',
                                                            ) || 'Rejected',
                                                        value:
                                                            summary?.rejected ??
                                                            0,
                                                    },
                                                    {
                                                        name:
                                                            t(
                                                                'menu.escalated',
                                                            ) || 'Escalated',
                                                        value:
                                                            summary?.escalated ??
                                                            0,
                                                    },
                                                ]}
                                                chartId="dashboard-grievance-status"
                                                showToolbar={false}
                                            >
                                                <StatusDonut
                                                    summary={summary}
                                                />
                                            </ChartControls>
                                        </section>
                                        <section className="min-w-0 rounded-md border p-3">
                                            <header className="mb-2 flex min-h-9 items-start justify-between gap-2">
                                                <div>
                                                    <CardTitle className="flex items-center gap-2 text-base">
                                                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                                                        {t(
                                                            'Action accepted by complainant',
                                                        )}
                                                    </CardTitle>
                                                </div>
                                                <ChartDownload
                                                    title={t(
                                                        'Action accepted by complainant',
                                                    )}
                                                    data={[
                                                        {
                                                            name: t('Accepted'),
                                                            value:
                                                                complainant_acceptance?.accepted ??
                                                                0,
                                                        },
                                                        {
                                                            name: t(
                                                                'Not accepted',
                                                            ),
                                                            value:
                                                                complainant_acceptance?.not_accepted ??
                                                                0,
                                                        },
                                                        {
                                                            name: t(
                                                                'Pending review',
                                                            ),
                                                            value:
                                                                complainant_acceptance?.pending_review ??
                                                                0,
                                                        },
                                                    ]}
                                                    chartId="dashboard-complainant-acceptance"
                                                />
                                            </header>
                                            <ChartControls
                                                title={t(
                                                    'Action accepted by complainant',
                                                )}
                                                data={[
                                                    {
                                                        name: t('Accepted'),
                                                        value:
                                                            complainant_acceptance?.accepted ??
                                                            0,
                                                    },
                                                    {
                                                        name: t('Not accepted'),
                                                        value:
                                                            complainant_acceptance?.not_accepted ??
                                                            0,
                                                    },
                                                    {
                                                        name: t(
                                                            'Pending review',
                                                        ),
                                                        value:
                                                            complainant_acceptance?.pending_review ??
                                                            0,
                                                    },
                                                ]}
                                                chartId="dashboard-complainant-acceptance"
                                                showToolbar={false}
                                            >
                                                <AcceptanceChart
                                                    data={
                                                        complainant_acceptance
                                                    }
                                                />
                                            </ChartControls>
                                        </section>
                                    </div>
                                </CardContent>
                            )}
                        </Card>

                        <Card className="gap-0 py-0">
                            <CardHeader className="flex flex-row items-center justify-end px-3 py-1">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon-xs"
                                    aria-label={
                                        projectChartsCollapsed
                                            ? 'Expand project charts'
                                            : 'Collapse project charts'
                                    }
                                    title={
                                        projectChartsCollapsed
                                            ? 'Expand charts'
                                            : 'Collapse charts'
                                    }
                                    onClick={() =>
                                        setProjectChartsCollapsed(
                                            (collapsed) => !collapsed,
                                        )
                                    }
                                >
                                    {projectChartsCollapsed ? (
                                        <Plus />
                                    ) : (
                                        <Minus />
                                    )}
                                </Button>
                            </CardHeader>
                            {!projectChartsCollapsed && (
                                <CardContent className="pt-0 pb-4">
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                        <Card className="gap-2 py-2">
                                            <CardHeader className="flex flex-row items-start justify-between gap-2">
                                                <div>
                                                    <CardTitle className="flex items-center gap-2">
                                                        <BarChart3 className="h-4 w-4 text-blue-600" />
                                                        {t(
                                                            'Projects by Region',
                                                        )}
                                                    </CardTitle>
                                                </div>
                                                <ChartDownload
                                                    title={t(
                                                        'Projects by Region',
                                                    )}
                                                    data={projectCountByRegion}
                                                    chartId="dashboard-projects-by-region"
                                                />
                                            </CardHeader>
                                            <CardContent className="pl-2">
                                                <ChartControls
                                                    title={t(
                                                        'Projects by Region',
                                                    )}
                                                    data={projectCountByRegion}
                                                    chartId="dashboard-projects-by-region"
                                                    showToolbar={false}
                                                >
                                                    <RankedBar
                                                        data={
                                                            projectCountByRegion
                                                        }
                                                        valueKey="count"
                                                    />
                                                </ChartControls>
                                            </CardContent>
                                        </Card>
                                        <Card className="gap-2 py-2">
                                            <CardHeader className="flex flex-row items-start justify-between gap-2">
                                                <div>
                                                    <CardTitle className="flex items-center gap-2">
                                                        <PieChartIcon className="h-4 w-4 text-blue-600" />
                                                        {t(
                                                            'Reports by category',
                                                        )}
                                                    </CardTitle>
                                                </div>
                                                <ChartDownload
                                                    title={t(
                                                        'Reports by category',
                                                    )}
                                                    data={by_issue_type ?? []}
                                                    chartId="dashboard-reports-by-category"
                                                />
                                            </CardHeader>
                                            <CardContent className="pl-2">
                                                <ChartControls
                                                    title={t(
                                                        'Reports by category',
                                                    )}
                                                    data={by_issue_type ?? []}
                                                    chartId="dashboard-reports-by-category"
                                                    showToolbar={false}
                                                >
                                                    <CategoryBar
                                                        data={by_issue_type}
                                                    />
                                                </ChartControls>
                                            </CardContent>
                                        </Card>
                                        <Card className="gap-2 py-2">
                                            <CardHeader className="flex flex-row items-start justify-between gap-2">
                                                <div>
                                                    <CardTitle>
                                                        {t(
                                                            'Regional — by district',
                                                        )}
                                                    </CardTitle>
                                                </div>
                                                <ChartDownload
                                                    title={t(
                                                        'Regional — by district',
                                                    )}
                                                    data={by_region ?? []}
                                                    chartId="dashboard-regional-by-district"
                                                />
                                            </CardHeader>
                                            <CardContent className="pl-2">
                                                <ChartControls
                                                    title={t(
                                                        'Regional — by district',
                                                    )}
                                                    data={by_region ?? []}
                                                    chartId="dashboard-regional-by-district"
                                                    showToolbar={false}
                                                >
                                                    <DoughnutChart
                                                        data={by_region}
                                                    />
                                                </ChartControls>
                                            </CardContent>
                                        </Card>
                                    </div>
                                </CardContent>
                            )}
                        </Card>
                    </TabsContent>

                    <TabsContent
                        value="analytics"
                        className="mt-0 space-y-6 p-3 sm:p-5"
                    >
                        <Heatmap data={heatmap} />
                        <Card className="gap-0 py-0">
                            <CardHeader className="flex flex-row items-center justify-end px-3 py-1">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon-xs"
                                    aria-label={
                                        analyticsChartsCollapsed
                                            ? 'Expand analytics charts'
                                            : 'Collapse analytics charts'
                                    }
                                    title={
                                        analyticsChartsCollapsed
                                            ? 'Expand charts'
                                            : 'Collapse charts'
                                    }
                                    onClick={() =>
                                        setAnalyticsChartsCollapsed(
                                            (collapsed) => !collapsed,
                                        )
                                    }
                                >
                                    {analyticsChartsCollapsed ? (
                                        <Plus />
                                    ) : (
                                        <Minus />
                                    )}
                                </Button>
                            </CardHeader>
                            {!analyticsChartsCollapsed && (
                                <CardContent className="pt-0 pb-4">
                                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                                        <Card className="gap-2 py-2">
                                            <CardHeader className="flex flex-row items-start justify-between gap-2">
                                                <CardTitle>
                                                    {t('menu.by_issue_type') ||
                                                        'By Issue Type'}
                                                </CardTitle>
                                                <ChartDownload
                                                    title="Grievances by issue type"
                                                    data={by_issue_type ?? []}
                                                    chartId="dashboard-analytics-issue-type"
                                                />
                                            </CardHeader>
                                            <CardContent>
                                                <ChartControls
                                                    title="Grievances by issue type"
                                                    data={by_issue_type ?? []}
                                                    chartId="dashboard-analytics-issue-type"
                                                    showToolbar={false}
                                                >
                                                    <Overview
                                                        data={by_issue_type}
                                                    />
                                                </ChartControls>
                                            </CardContent>
                                        </Card>
                                        <Card className="gap-2 py-2">
                                            <CardHeader className="flex flex-row items-start justify-between gap-2">
                                                <CardTitle>
                                                    {t('menu.by_region') ||
                                                        'By Region'}
                                                </CardTitle>
                                                <ChartDownload
                                                    title="Grievances by division"
                                                    data={by_division ?? []}
                                                    chartId="dashboard-analytics-by-region"
                                                />
                                            </CardHeader>
                                            <CardContent>
                                                <ChartControls
                                                    title="Grievances by division"
                                                    data={by_division ?? []}
                                                    chartId="dashboard-analytics-by-region"
                                                    showToolbar={false}
                                                >
                                                    <DivisionDonut
                                                        data={by_division}
                                                    />
                                                </ChartControls>
                                            </CardContent>
                                        </Card>
                                    </div>
                                </CardContent>
                            )}
                        </Card>
                    </TabsContent>

                    <TabsContent
                        value="reports"
                        className="mt-0 space-y-6 p-3 sm:p-5"
                    >
                        <Card>
                            <CardHeader className="flex flex-row items-start justify-between gap-4">
                                <div className="space-y-1.5">
                                    <CardTitle className="flex items-center gap-2">
                                        <Sparkles className="size-4 text-primary" />
                                        AI report summary
                                    </CardTitle>
                                    <CardDescription>
                                        Generate a management summary from
                                        aggregate dashboard statistics. No
                                        individual grievance details are sent.
                                    </CardDescription>
                                </div>
                                <Button
                                    type="button"
                                    variant="outline"
                                    disabled={
                                        !ai_summary_enabled || generatingSummary
                                    }
                                    onClick={() => {
                                        router.post(
                                            route('dashboard.ai-summary'),
                                            {},
                                            {
                                                preserveScroll: true,
                                                onStart: () =>
                                                    setGeneratingSummary(true),
                                                onFinish: () =>
                                                    setGeneratingSummary(false),
                                            },
                                        );
                                    }}
                                >
                                    <Sparkles className="size-4" />
                                    {generatingSummary
                                        ? 'Generating…'
                                        : 'Generate summary'}
                                </Button>
                            </CardHeader>
                            <CardContent>
                                {!ai_summary_enabled ? (
                                    <p className="text-sm text-muted-foreground">
                                        AI summaries are disabled. Set
                                        GRIEVANCE_AI_ENABLED=true and configure
                                        an AI provider API key to enable them.
                                    </p>
                                ) : flash.ai_error ? (
                                    <p
                                        role="alert"
                                        className="text-sm text-destructive"
                                    >
                                        {flash.ai_error}
                                    </p>
                                ) : flash.ai_summary ? (
                                    <div className="rounded-md border bg-muted/30 p-4 text-sm leading-6 whitespace-pre-line">
                                        {flash.ai_summary}
                                    </div>
                                ) : (
                                    <p className="text-sm text-muted-foreground">
                                        Generate an AI summary of current
                                        workload, resolution trends, and report
                                        statistics.
                                    </p>
                                )}
                            </CardContent>
                        </Card>
                        <ComplianceReport data={compliance} />
                    </TabsContent>
                </Tabs>
            </div>
        </IndexLayout>
    );
}

function StatCard({
    title,
    value,
    icon: Icon,
    color,
    background,
}: {
    title: string;
    value: number | string;
    icon: React.ElementType;
    color: string;
    background: string;
}) {
    return (
        <Card className="border-border/70 shadow-sm">
            <CardContent className="flex items-center gap-3 p-4">
                <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
                    style={{ backgroundColor: background, color }}
                >
                    <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                    <div className="text-xl font-bold tracking-tight">
                        {value}
                    </div>
                    <div className="truncate text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                        {title}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

function DivisionDonut({ data }: { data?: DashboardData['by_division'] }) {
    const colors = [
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
    ];
    const chartData = (data ?? []).filter((d) => d.count > 0);

    if (chartData.length === 0) {
        return (
            <div className="flex h-[clamp(280px,85vw,350px)] items-center justify-center text-sm text-muted-foreground">
                No division data available
            </div>
        );
    }

    return (
        <div className="h-[clamp(280px,85vw,350px)] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={chartData}
                        dataKey="count"
                        nameKey="name"
                        innerRadius={70}
                        outerRadius={110}
                        paddingAngle={2}
                        stroke="#ffffff"
                        strokeWidth={2}
                    >
                        {chartData.map((entry, index) => (
                            <Cell
                                key={`division-${entry.name}-${index}`}
                                fill={colors[index % colors.length]}
                            />
                        ))}
                    </Pie>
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
                    <Legend
                        verticalAlign="bottom"
                        height={36}
                        iconType="circle"
                        formatter={(value) => (
                            <span className="text-xs font-semibold text-foreground">
                                {value}
                            </span>
                        )}
                    />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
}

function AcceptanceChart({
    data,
}: {
    data?: DashboardData['complainant_acceptance'];
}) {
    const items = [
        { name: 'Accepted', value: data?.accepted ?? 0, color: '#22c55e' },
        {
            name: 'Not accepted',
            value: data?.not_accepted ?? 0,
            color: '#ef4444',
        },
        {
            name: 'Pending review',
            value: data?.pending_review ?? 0,
            color: '#f59e0b',
        },
    ];
    const total = items.reduce((sum, item) => sum + item.value, 0);
    const segments = items.reduce<
        Array<{ name: string; color: string; x: number; width: number }>
    >((result, item) => {
        const width = total > 0 ? (item.value / total) * 300 : 0;
        const x = result.length
            ? result[result.length - 1].x + result[result.length - 1].width
            : 0;
        result.push({ name: item.name, color: item.color, x, width });

        return result;
    }, []);

    return (
        <div className="space-y-3">
            <svg
                viewBox="0 0 300 12"
                role="img"
                aria-label="Complainant acceptance distribution"
                className="h-3 w-full overflow-hidden rounded-full bg-muted"
            >
                {segments.map((segment) => (
                    <rect
                        key={segment.name}
                        x={segment.x}
                        y="0"
                        width={segment.width}
                        height="12"
                        fill={segment.color}
                    />
                ))}
            </svg>
            <div className="grid grid-cols-3 gap-2">
                {items.map((item) => (
                    <div
                        key={item.name}
                        className="flex flex-col items-center rounded-md border p-2"
                    >
                        <span
                            className="mb-1 h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: item.color }}
                        />
                        <span className="text-lg font-semibold text-foreground">
                            {item.value}
                        </span>
                        <span className="text-center text-[11px] text-muted-foreground">
                            {item.name}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

function StatusDonut({ summary }: { summary: DashboardData['summary'] }) {
    const data = [
        { name: 'Pending', value: summary?.pending ?? 0, color: '#f97316' },
        { name: 'Resolved', value: summary?.resolved ?? 0, color: '#22c55e' },
        {
            name: 'In progress',
            value: summary?.in_progress ?? 0,
            color: '#8b5cf6',
        },
        { name: 'Closed', value: summary?.closed ?? 0, color: '#2563eb' },
        { name: 'Rejected', value: summary?.rejected ?? 0, color: '#ef4444' },
        { name: 'Escalated', value: summary?.escalated ?? 0, color: '#eab308' },
    ].filter((item) => item.value > 0);

    return (
        <div className="h-[250px] w-full">
            {data.length === 0 ? (
                <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                    No grievance data available
                </div>
            ) : (
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={data}
                            dataKey="value"
                            nameKey="name"
                            innerRadius={58}
                            outerRadius={88}
                            paddingAngle={3}
                            stroke="#ffffff"
                            strokeWidth={2}
                        >
                            {data.map((item) => (
                                <Cell key={item.name} fill={item.color} />
                            ))}
                        </Pie>
                        <Tooltip
                            formatter={(value, name) => [value, name]}
                            contentStyle={{
                                borderRadius: 10,
                                border: '1px solid var(--border)',
                                backgroundColor: 'var(--popover)',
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
                            verticalAlign="bottom"
                            height={36}
                            iconType="circle"
                            formatter={(value) => (
                                <span className="text-xs font-semibold text-foreground">
                                    {value}
                                </span>
                            )}
                        />
                    </PieChart>
                </ResponsiveContainer>
            )}
        </div>
    );
}
