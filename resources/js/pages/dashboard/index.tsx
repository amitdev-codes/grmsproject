import { router, usePage } from '@inertiajs/react';
import {
    BarChart3,
    CheckCircle2,
    Clock3,
    PieChart as PieChartIcon,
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
import { ComplianceReport } from './compliance-report';
import { Heatmap } from './heatmap';
import { Overview } from './overview';
import { CategoryBar, DoughnutChart, RankedBar } from './mini-charts';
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
    projects: { name: string; district: string; total: number; resolved: number }[];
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
    } =
        usePage<SharedData & { dashboard: DashboardData }>().props.dashboard ??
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
        <IndexLayout
            title="dashboard"
        >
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
                        title="Complainant accepted"
                        value={complainant_acceptance?.accepted ?? 0}
                        icon={CheckCircle2}
                        color="#15803d"
                        background="#dcfce7"
                    />
                    <StatCard
                        title="Complainant not accepted"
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
                    className="space-y-4"
                >
                    <TabsList className="grid w-full max-w-md grid-cols-3 rounded-full border border-border/60 bg-muted/40 p-1">
                        <TabsTrigger
                            value="overview"
                            className="rounded-full text-xs font-medium data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
                        >
                            <span className="flex items-center gap-1.5">
                                {t('menu.overview') || 'Overview'}
                                <span className="rounded-full bg-primary/15 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                                    {summary?.total ?? 0}
                                </span>
                            </span>
                        </TabsTrigger>
                        <TabsTrigger
                            value="analytics"
                            className="rounded-full text-xs font-medium data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
                        >
                            {t('menu.analytics') || 'Analytics'}
                        </TabsTrigger>
                        <TabsTrigger
                            value="reports"
                            className="rounded-full text-xs font-medium data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
                        >
                            <span className="flex items-center gap-1.5">
                                {t('menu.reports') || 'Reports'}
                                <span className="rounded-full bg-primary/15 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                                    {(compliance ?? []).length}
                                </span>
                            </span>
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="overview" className="space-y-4">
                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                            <Card>
                                <CardHeader>
                                    <CardTitle>
                                        {t('menu.recent_grievances') ||
                                            'Recent Grievances'}
                                    </CardTitle>
                                    <CardDescription>
                                        {t('menu.five_this_month') ||
                                            '5 grievances this month.'}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <RecentSales data={by_channel} />
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <PieChartIcon className="h-4 w-4 text-blue-600" />
                                        Grievance status
                                    </CardTitle>
                                    <CardDescription>
                                        Current distribution of all grievances
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <StatusDonut summary={summary} />
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                                        Action accepted by complainant
                                    </CardTitle>
                                    <CardDescription>
                                        Accepted, not accepted and pending review
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <AcceptanceChart data={complainant_acceptance} />
                                </CardContent>
                            </Card>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <BarChart3 className="h-4 w-4 text-blue-600" />
                                        Projects by Region
                                    </CardTitle>
                                    <CardDescription>
                                        Number of projects per district/region
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="pl-2">
                                    <RankedBar
                                        data={projectCountByRegion}
                                        valueKey="count"
                                    />
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <PieChartIcon className="h-4 w-4 text-blue-600" />
                                        Reports by category
                                    </CardTitle>
                                    <CardDescription>
                                        Grievances grouped by category
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="pl-2">
                                    <CategoryBar data={by_issue_type} />
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader>
                                    <CardTitle>Regional — by district</CardTitle>
                                    <CardDescription>
                                        Grievances across districts and regions
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="pl-2">
                                    <DoughnutChart data={by_region} />
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>

                    <TabsContent value="analytics" className="space-y-6">
                        <Heatmap data={heatmap} />
                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                            <Card>
                                <CardHeader>
                                    <CardTitle>
                                        {t('menu.by_issue_type') ||
                                            'By Issue Type'}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <Overview data={by_issue_type} />
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader>
                                    <CardTitle>
                                        {t('menu.by_region') || 'By Region'}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <DivisionDonut data={by_division} />
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>

                    <TabsContent value="reports" className="space-y-6">
                        <Card>
                            <CardHeader className="flex flex-row items-start justify-between gap-4">
                                <div className="space-y-1.5">
                                    <CardTitle className="flex items-center gap-2">
                                        <Sparkles className="size-4 text-primary" />
                                        AI report summary
                                    </CardTitle>
                                    <CardDescription>
                                        Generate a management summary from aggregate dashboard statistics. No individual grievance details are sent.
                                    </CardDescription>
                                </div>
                                <Button
                                    type="button"
                                    variant="outline"
                                    disabled={!ai_summary_enabled || generatingSummary}
                                    onClick={() => {
                                        router.post(
                                            route('dashboard.ai-summary'),
                                            {},
                                            {
                                                preserveScroll: true,
                                                onStart: () => setGeneratingSummary(true),
                                                onFinish: () => setGeneratingSummary(false),
                                            },
                                        );
                                    }}
                                >
                                    <Sparkles className="size-4" />
                                    {generatingSummary ? 'Generating…' : 'Generate summary'}
                                </Button>
                            </CardHeader>
                            <CardContent>
                                {!ai_summary_enabled ? (
                                    <p className="text-sm text-muted-foreground">
                                        AI summaries are disabled. Set GRIEVANCE_AI_ENABLED=true and configure an AI provider API key to enable them.
                                    </p>
                                ) : flash.ai_error ? (
                                    <p role="alert" className="text-sm text-destructive">
                                        {flash.ai_error}
                                    </p>
                                ) : flash.ai_summary ? (
                                    <div className="rounded-md border bg-muted/30 p-4 text-sm leading-6 whitespace-pre-line">
                                        {flash.ai_summary}
                                    </div>
                                ) : (
                                    <p className="text-sm text-muted-foreground">
                                        Generate an AI summary of current workload, resolution trends, and report statistics.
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
                    <div className="text-xl font-bold tracking-tight">{value}</div>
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
        '#2563eb', '#16a34a', '#dc2626', '#d97706', '#7c3aed',
        '#0891b2', '#db2777', '#65a30d', '#ea580c', '#4f46e5',
    ];
    const chartData = (data ?? []).filter((d) => d.count > 0);

    if (chartData.length === 0) {
        return (
            <div className="flex h-[350px] items-center justify-center text-sm text-muted-foreground">
                No division data available
            </div>
        );
    }

    return (
        <ResponsiveContainer width="100%" height={350}>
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
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '6px',
                    }}
                />
                <Legend
                    verticalAlign="bottom"
                    height={36}
                    iconType="circle"
                    formatter={(value) => (
                        <span className="text-xs text-muted-foreground">
                            {value}
                        </span>
                    )}
                />
            </PieChart>
        </ResponsiveContainer>
    );
}

function AcceptanceChart({
    data,
}: {
    data?: DashboardData['complainant_acceptance'];
}) {
    const items = [
        { name: 'Accepted', value: data?.accepted ?? 0, color: '#22c55e' },
        { name: 'Not accepted', value: data?.not_accepted ?? 0, color: '#ef4444' },
        { name: 'Pending review', value: data?.pending_review ?? 0, color: '#f59e0b' },
    ];
    const total = items.reduce((sum, item) => sum + item.value, 0);

    return (
        <div className="space-y-3">
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-muted">
                {total > 0 &&
                    items.map((item) => (
                        <div
                            key={item.name}
                            style={{
                                width: `${(item.value / total) * 100}%`,
                                backgroundColor: item.color,
                            }}
                            title={`${item.name}: ${item.value}`}
                        />
                    ))}
            </div>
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
                                border: '1px solid #e2e8f0',
                                backgroundColor: '#ffffff',
                                color: '#0f172a',
                            }}
                        />
                        <Legend
                            verticalAlign="bottom"
                            height={36}
                            iconType="circle"
                            formatter={(value) => (
                                <span className="text-xs text-muted-foreground">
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
