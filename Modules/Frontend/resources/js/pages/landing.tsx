import {
    Accordion,
    AccordionItem,
    AccordionTrigger,
    AccordionContent,
} from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Link } from '@inertiajs/react';
import {
    Route,
    Clock,
    ShieldCheck,
    BarChart3,
    Bell,
    FileText,
    Lock,
    ArrowRight,
    CheckCircle2,
    Users,
    Home,
    HardHat,
    ClipboardCheck,
    UserCheck,
    Send,
    Search,
    Mic,
    Download,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import {
    BarChart,
    Bar,
    AreaChart,
    Area,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    Tooltip,
    Legend,
    ResponsiveContainer,
    RadarChart,
    Radar,
    PolarAngleAxis,
    PolarRadiusAxis,
} from 'recharts';
import type { IconType } from './site-shared';
import {
    PageShell,
    NavBar,
    Footer,
    MountainRoadBackdrop,
    useI18n,
    FILE_GRIEVANCE_URL,
    VOICE_GRIEVANCE_URL,
    useApplicationSettings,
    useLandingStats,
} from './site-shared';

const STATUS_COLORS = [
    'var(--resolved)',
    'var(--accent)',
    'var(--text-secondary)',
];

function getCumulativeData(
    monthly: { month: string; received: number; resolved: number }[],
): { month: string; received: number; resolved: number }[] {
    return monthly.reduce<{
        month: string;
        received: number;
        resolved: number;
    }[]>((acc, item) => {
        const previous = acc[acc.length - 1] ?? { received: 0, resolved: 0 };

        acc.push({
            month: item.month,
            received: previous.received + item.received,
            resolved: previous.resolved + item.resolved,
        });

        return acc;
    }, []);
}

const TICKET_ICONS: IconType[] = [
    FileText,
    ClipboardCheck,
    UserCheck,
    CheckCircle2,
];

function useTicketCycle(intervalMs = 2200) {
    const [stage, setStage] = useState(0);
    useEffect(() => {
        const id = setInterval(
            () => setStage((s) => (s + 1) % TICKET_ICONS.length),
            intervalMs,
        );

        return () => clearInterval(id);
    }, [intervalMs]);

    return stage;
}

function TicketMockup() {
    const stage = useTicketCycle();
    const { t } = useI18n();
    const resolved = stage === t.ticket.stages.length - 1;

    return (
        <div
            className="relative min-w-0 rounded-md border p-6 shadow-sm"
            style={{
                borderColor: 'var(--border)',
                background: 'var(--bg-raised)',
            }}
        >
            <div className="mb-4 flex items-center justify-between">
                <span
                    className="max-w-[65%] truncate font-mono text-xs"
                    style={{ color: 'var(--text-secondary)' }}
                >
                    CASE #GRM-2026-01147
                </span>
                <Badge
                    variant="outline"
                    className="font-mono text-xs"
                    style={{
                        borderColor: 'var(--border)',
                        color: 'var(--text-secondary)',
                    }}
                >
                    {t.ticket.dept}
                </Badge>
            </div>
            <h4 className="mb-1 font-display text-lg font-semibold">
                {t.ticket.title}
            </h4>
            <p
                className="mb-5 text-sm"
                style={{ color: 'var(--text-secondary)' }}
            >
                {t.ticket.meta}
            </p>
            <div className="mb-5 space-y-3">
                {t.ticket.stages.map((label, i) => {
                    const Icon = TICKET_ICONS[i];
                    const active = i <= stage;
                    const isCurrent = i === stage;
                    const isLast = i === t.ticket.stages.length - 1;

                    return (
                        <div key={label} className="flex items-center gap-3">
                            <div
                                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors duration-500"
                                style={{
                                    background: active
                                        ? isLast
                                            ? 'var(--resolved)'
                                            : 'var(--accent)'
                                        : 'transparent',
                                    border: `1.5px solid ${active ? 'transparent' : 'var(--border)'}`,
                                }}
                            >
                                <Icon
                                    className="h-3.5 w-3.5"
                                    style={{
                                        color: active
                                            ? '#FFFFFF'
                                            : 'var(--text-secondary)',
                                    }}
                                />
                            </div>
                            <span
                                className="text-sm transition-colors duration-500"
                                style={{
                                    color: active
                                        ? 'var(--text-primary)'
                                        : 'var(--text-secondary)',
                                    fontWeight: isCurrent ? 600 : 400,
                                }}
                            >
                                {label}
                            </span>
                            {i < t.ticket.stages.length - 1 && (
                                <div
                                    className="h-px flex-1"
                                    style={{
                                        background:
                                            active && i < stage
                                                ? 'var(--accent)'
                                                : 'var(--border)',
                                    }}
                                />
                            )}
                        </div>
                    );
                })}
            </div>
            <Separator style={{ background: 'var(--border)' }} />
            <div className="flex items-center justify-between pt-4">
                <span
                    className="text-xs"
                    style={{ color: 'var(--text-secondary)' }}
                >
                    {t.ticket.sla}
                </span>
                <span
                    className="font-mono text-xs"
                    style={{ color: 'var(--text-secondary)' }}
                >
                    {t.ticket.day}
                </span>
            </div>
            <div
                className="absolute -top-4 -right-4 flex h-20 w-20 items-center justify-center rounded-full text-center font-display text-xs font-semibold tracking-wide uppercase transition-all duration-500"
                style={{
                    border: '2px solid var(--resolved)',
                    color: 'var(--resolved)',
                    transform: resolved
                        ? 'rotate(-12deg) scale(1)'
                        : 'rotate(-12deg) scale(0)',
                    opacity: resolved ? 1 : 0,
                    background: 'var(--resolved-bg)',
                }}
            >
                {t.ticket.resolvedStamp}
            </div>
        </div>
    );
}

function Hero() {
    const { t } = useI18n();
    const settings = useApplicationSettings();

    return (
        <section className="relative overflow-hidden">
            <MountainRoadBackdrop />
            <div className="relative mx-auto grid min-w-0 max-w-6xl items-center gap-6 px-6 py-8 md:grid-cols-2 md:gap-10 md:py-10">
                <div className="min-w-0">
                    <Badge
                        variant="outline"
                        className="mb-3 max-w-full whitespace-normal text-balance font-mono text-xs"
                        style={{
                            borderColor: 'var(--accent)',
                            color: 'var(--accent-dark)',
                            background: 'var(--bg-raised)',
                        }}
                    >
                        {t.hero.eyebrow}
                    </Badge>
                    <h1 className="mb-3 font-display text-3xl leading-[1.1] font-semibold md:text-4xl">
                        {settings.project_name ?? t.hero.headline[0]}
                    </h1>
                    <p
                        className="mb-5 max-w-lg text-base"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        {settings.description ?? settings.tagline ?? t.hero.sub}
                    </p>
                    <div className="mb-5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-3">
                        <Button
                            asChild
                            size="lg"
                            style={{
                                background: 'var(--accent)',
                                color: '#FFFFFF',
                            }}
                        >
                            <Link href={FILE_GRIEVANCE_URL}>
                                {t.hero.ctaPrimary}
                                <ArrowRight className="ml-1.5 h-4 w-4" />
                            </Link>
                        </Button>

                        <Button asChild size="lg" variant="outline" className="min-w-0 whitespace-normal">
                            <Link href={VOICE_GRIEVANCE_URL}>
                                <Mic className="mr-1.5 h-4 w-4" />
                                {t.voicePage.title}
                            </Link>
                        </Button>
                    </div>
                </div>
                <div className="min-w-0">
                    <TicketMockup />
                </div>
            </div>
        </section>
    );
}

function downloadCsv(fileName: string, rows: unknown[]) {
    if (!rows || rows.length === 0) {
        return;
    }

    const records = rows as Record<string, unknown>[];
    const headers = Object.keys(records[0]);
    const escape = (value: unknown): string => {
        const str = value === null || value === undefined ? '' : String(value);

        return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
    };

    const csv = [
        headers.join(','),
        ...records.map((row) => headers.map((header) => escape(row[header])).join(',')),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');

    anchor.href = url;
    anchor.download = `${fileName}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
}

function ChartCard({
    title,
    data,
    fileName,
    children,
}: {
    title: string;
    data?: unknown[];
    fileName?: string;
    children: React.ReactNode;
}) {
    return (
        <div
            className="rounded-md border p-5"
            style={{
                borderColor: 'var(--border)',
                background: 'var(--bg-page)',
            }}
        >
            <div className="mb-4 flex items-center justify-between gap-3">
                <h3 className="text-sm font-semibold">{title}</h3>
                {data && data.length > 0 && (
                    <button
                        type="button"
                        onClick={() => downloadCsv(fileName ?? 'chart', data)}
                        className="flex shrink-0 items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors"
                        style={{
                            borderColor: 'var(--border)',
                            color: 'var(--text-secondary)',
                            background: 'var(--bg-raised)',
                        }}
                    >
                        <Download className="h-3.5 w-3.5" />
                        CSV
                    </button>
                )}
            </div>
            {children}
        </div>
    );
}

function ReportsSection() {
    const { t } = useI18n();
    const stats = useLandingStats();
    const monthlyData = stats?.monthly ?? [];
    const cumulativeData = getCumulativeData(monthlyData);
    const tooltipStyle = {
        background: 'var(--bg-page)',
        border: '1px solid var(--border)',
        borderRadius: 6,
        color: 'var(--text-primary)',
        fontSize: 13,
    };
    const channelData = stats?.channels ?? [];
    const categoryData = stats?.categories ?? [];

    const regions = (stats?.regionalDashboard ?? []).filter((r) => r.total_grievances > 0);
    const projects = (stats?.projectDashboard ?? []).filter((p) => p.total_grievances > 0);

    const regionBarData = regions.map((r) => ({
        name: r.name.length > 12 ? r.name.substring(0, 12) + '…' : r.name,
        fullName: r.name,
        received: r.total_grievances,
        resolved: r.resolved_grievances,
        pending: r.pending_grievances,
    }));

    const regionRadarData = regions.slice(0, 8).map((r) => ({
        district: r.name,
        total: r.total_grievances,
        resolved: r.resolved_grievances,
    }));

    const projectRegionMap = new Map<string, { received: number; resolved: number }>();
    projects.forEach((p) => {
        const current = projectRegionMap.get(p.district) ?? { received: 0, resolved: 0 };
        current.received += p.total_grievances;
        current.resolved += p.resolved_grievances;
        projectRegionMap.set(p.district, current);
    });
    const projectRegionData = [...projectRegionMap.entries()]
        .map(([name, value]) => ({
            name: name.length > 12 ? name.substring(0, 12) + '…' : name,
            fullName: name,
            received: value.received,
            resolved: value.resolved,
        }))
        .sort((a, b) => b.received - a.received);

    const projectStatusData = projects.map((p) => ({
        name: p.code || p.title.substring(0, 15),
        fullName: p.title,
        pending: Math.max(0, p.total_grievances - p.resolved_grievances),
        completed: p.resolved_grievances,
    }));

    return (
        <section
            className="border-y"
            style={{
                borderColor: 'var(--border)',
                background: 'var(--bg-raised)',
            }}
        >
            <div className="mx-auto max-w-6xl px-6 py-14">
                <h2 className="mb-1 text-center font-display text-2xl font-semibold md:text-3xl">
                    {t.chart.heading}
                </h2>
                <p
                    className="mb-8 text-center text-sm"
                    style={{ color: 'var(--text-secondary)' }}
                >
                    {t.chart.sub}
                </p>

                <Accordion
                    type="multiple"
                    defaultValue={['channels', 'category', 'regions', 'projects']}
                    className="space-y-3"
                >
                    <AccordionItem
                        value="channels"
                        className="rounded-md border px-5"
                        style={{ borderColor: 'var(--border)', background: 'var(--bg-page)' }}
                    >
                        <AccordionTrigger className="text-sm font-semibold hover:no-underline">
                            Report By Channels/Month
                        </AccordionTrigger>
                        <AccordionContent>
                            <div className="grid gap-5 pt-2 md:grid-cols-2">
                                <ChartCard
                                    title={`${t.chart.legendReceived} / ${t.chart.legendResolved} — month by month`}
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
                                                />
                                                <YAxis
                                                    stroke="var(--text-secondary)"
                                                    fontSize={12}
                                                    tickLine={false}
                                                    axisLine={false}
                                                />
                                                <Tooltip contentStyle={tooltipStyle} />
                                                <Legend
                                                    wrapperStyle={{
                                                        fontSize: 13,
                                                        color: 'var(--text-secondary)',
                                                    }}
                                                />
                                                <Bar
                                                    dataKey="received"
                                                    name={t.chart.legendReceived}
                                                    fill="var(--text-secondary)"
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
                                    title="Complaints by channel"
                                    data={channelData}
                                    fileName="report-by-channel"
                                >
                                    <div style={{ width: '100%', height: 280 }}>
                                        <ResponsiveContainer>
                                            <BarChart data={channelData} layout="vertical" margin={{ left: 10 }}>
                                                <XAxis type="number" stroke="var(--text-secondary)" fontSize={12} />
                                                <YAxis type="category" dataKey="name" width={100} stroke="var(--text-secondary)" fontSize={11} />
                                                <Tooltip contentStyle={tooltipStyle} />
                                                <Bar dataKey="value" name="Complaints" fill="var(--accent)" radius={[0, 4, 4, 0]} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </ChartCard>
                            </div>
                        </AccordionContent>
                    </AccordionItem>

                    <AccordionItem
                        value="category"
                        className="rounded-md border px-5"
                        style={{ borderColor: 'var(--border)', background: 'var(--bg-page)' }}
                    >
                        <AccordionTrigger className="text-sm font-semibold hover:no-underline">
                            Report By Category/Year
                        </AccordionTrigger>
                        <AccordionContent>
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
                                                />
                                                <YAxis
                                                    stroke="var(--text-secondary)"
                                                    fontSize={11}
                                                    tickLine={false}
                                                    axisLine={false}
                                                />
                                                <Tooltip contentStyle={tooltipStyle} />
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
                                    title="Complaints by category"
                                    data={categoryData}
                                    fileName="report-by-category"
                                >
                                    <div style={{ width: '100%', height: 280 }}>
                                        <ResponsiveContainer>
                                            <PieChart>
                                                <Pie
                                                    data={categoryData}
                                                    dataKey="value"
                                                    nameKey="name"
                                                    cx="50%"
                                                    cy="50%"
                                                    outerRadius={85}
                                                    label={{ fontSize: 11, fill: 'var(--text-secondary)' }}
                                                >
                                                    {categoryData.map((_, index) => (
                                                        <Cell key={index} fill={STATUS_COLORS[index % STATUS_COLORS.length]} />
                                                    ))}
                                                </Pie>
                                                <Tooltip contentStyle={tooltipStyle} />
                                                <Legend wrapperStyle={{ fontSize: 11, color: 'var(--text-secondary)' }} />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </div>
                                </ChartCard>
                            </div>
                        </AccordionContent>
                    </AccordionItem>

                    <AccordionItem
                        value="regions"
                        className="rounded-md border px-5"
                        style={{ borderColor: 'var(--border)', background: 'var(--bg-page)' }}
                    >
                        <AccordionTrigger className="text-sm font-semibold hover:no-underline">
                            Report By Regions/District
                        </AccordionTrigger>
                        <AccordionContent>
                            <div className="grid gap-5 pt-2 md:grid-cols-2">
                                <ChartCard
                                    title="Grievances by District"
                                    data={regionBarData}
                                    fileName="report-by-region"
                                >
                                    <div style={{ width: '100%', height: 280 }}>
                                        <ResponsiveContainer>
                                            <BarChart data={regionBarData} barGap={4}>
                                                <XAxis dataKey="name" stroke="var(--text-secondary)" fontSize={10} tickLine={false} />
                                                <YAxis stroke="var(--text-secondary)" fontSize={10} tickLine={false} axisLine={false} />
                                                <Tooltip
                                                    contentStyle={tooltipStyle}
                                                    labelFormatter={(_, payload) => payload?.[0]?.payload?.fullName || ''}
                                                />
                                                <Legend wrapperStyle={{ fontSize: 12, color: 'var(--text-secondary)' }} />
                                                <Bar dataKey="received" name="Received" fill="var(--text-secondary)" radius={[3, 3, 0, 0]} />
                                                <Bar dataKey="resolved" name="Resolved" fill="var(--resolved)" radius={[3, 3, 0, 0]} />
                                                <Bar dataKey="pending" name="Pending" fill="var(--accent)" radius={[3, 3, 0, 0]} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </ChartCard>

                                <ChartCard
                                    title="District Radar — Received vs Resolved"
                                    data={regionRadarData}
                                    fileName="report-by-region-radar"
                                >
                                    <div style={{ width: '100%', height: 280 }}>
                                        <ResponsiveContainer>
                                            <RadarChart data={regionRadarData}>
                                                <PolarAngleAxis dataKey="district" tick={{ fontSize: 10, fill: 'var(--text-secondary)' }} />
                                                <PolarRadiusAxis tick={{ fontSize: 9, fill: 'var(--text-secondary)' }} />
                                                <Radar name="Received" dataKey="total" stroke="var(--text-secondary)" fill="var(--text-secondary)" fillOpacity={0.2} />
                                                <Radar name="Resolved" dataKey="resolved" stroke="var(--resolved)" fill="var(--resolved)" fillOpacity={0.3} />
                                                <Tooltip contentStyle={tooltipStyle} />
                                                <Legend wrapperStyle={{ fontSize: 12, color: 'var(--text-secondary)' }} />
                                            </RadarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </ChartCard>
                            </div>
                        </AccordionContent>
                    </AccordionItem>

                    <AccordionItem
                        value="projects"
                        className="rounded-md border px-5"
                        style={{ borderColor: 'var(--border)', background: 'var(--bg-page)' }}
                    >
                        <AccordionTrigger className="text-sm font-semibold hover:no-underline">
                            Report By projects
                        </AccordionTrigger>
                        <AccordionContent>
                            <div className="grid gap-5 pt-2 md:grid-cols-2">
                                <ChartCard
                                    title="Registered Grievances by Region"
                                    data={projectRegionData}
                                    fileName="project-by-region"
                                >
                                    <div style={{ width: '100%', height: 280 }}>
                                        <ResponsiveContainer>
                                            <BarChart data={projectRegionData} barGap={4}>
                                                <XAxis dataKey="name" stroke="var(--text-secondary)" fontSize={10} tickLine={false} />
                                                <YAxis stroke="var(--text-secondary)" fontSize={10} tickLine={false} axisLine={false} />
                                                <Tooltip
                                                    contentStyle={tooltipStyle}
                                                    labelFormatter={(_, payload) => payload?.[0]?.payload?.fullName || ''}
                                                />
                                                <Legend wrapperStyle={{ fontSize: 12, color: 'var(--text-secondary)' }} />
                                                <Bar dataKey="received" name="Received" fill="var(--text-secondary)" radius={[3, 3, 0, 0]} />
                                                <Bar dataKey="resolved" name="Resolved" fill="var(--resolved)" radius={[3, 3, 0, 0]} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </ChartCard>

                                <ChartCard
                                    title="Projects — Pending vs Completed"
                                    data={projectStatusData}
                                    fileName="project-pending-completed"
                                >
                                    <div style={{ width: '100%', height: 280 }}>
                                        <ResponsiveContainer>
                                            <BarChart data={projectStatusData} barGap={4}>
                                                <XAxis dataKey="name" stroke="var(--text-secondary)" fontSize={10} tickLine={false} />
                                                <YAxis stroke="var(--text-secondary)" fontSize={10} tickLine={false} axisLine={false} />
                                                <Tooltip
                                                    contentStyle={tooltipStyle}
                                                    labelFormatter={(_, payload) => payload?.[0]?.payload?.fullName || ''}
                                                />
                                                <Legend wrapperStyle={{ fontSize: 12, color: 'var(--text-secondary)' }} />
                                                <Bar dataKey="pending" name="Pending" fill="var(--accent)" radius={[3, 3, 0, 0]} />
                                                <Bar dataKey="completed" name="Completed" fill="var(--resolved)" radius={[3, 3, 0, 0]} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </ChartCard>
                            </div>
                        </AccordionContent>
                    </AccordionItem>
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

function ProblemSolution() {
    const { t } = useI18n();

    return (
        <section className="mx-auto max-w-6xl px-6 py-20">
            <h2 className="mb-10 text-center font-display text-3xl font-semibold">
                {t.problem.heading}
            </h2>
            <div
                className="grid gap-px overflow-hidden rounded-md border md:grid-cols-2"
                style={{ borderColor: 'var(--border)' }}
            >
                <div className="p-6" style={{ background: 'var(--bg-raised)' }}>
                    <h3
                        className="mb-6 text-sm font-semibold tracking-wide uppercase"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        {t.problem.withoutTitle}
                    </h3>
                    <div className="space-y-6">
                        {t.problem.rows.map((r) => (
                            <p
                                key={r.old}
                                className="text-sm leading-relaxed"
                                style={{ color: 'var(--text-secondary)' }}
                            >
                                {r.old}
                            </p>
                        ))}
                    </div>
                </div>
                <div className="p-6" style={{ background: 'var(--bg-page)' }}>
                    <h3
                        className="mb-6 text-sm font-semibold tracking-wide uppercase"
                        style={{ color: 'var(--accent-dark)' }}
                    >
                        {t.problem.withTitle}
                    </h3>
                    <div className="space-y-6">
                        {t.problem.rows.map((r) => (
                            <p
                                key={r.grms}
                                className="flex gap-2 text-sm leading-relaxed"
                            >
                                <CheckCircle2
                                    className="mt-0.5 h-4 w-4 shrink-0"
                                    style={{ color: 'var(--resolved)' }}
                                />
                                <span>{r.grms}</span>
                            </p>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}

const FEATURE_ICONS: IconType[] = [
    Send,
    Route,
    Clock,
    Lock,
    FileText,
    BarChart3,
];

function Features() {
    const { t } = useI18n();

    return (
        <section id="features" className="mx-auto max-w-6xl px-6 py-20">
            <h2 className="mb-2 text-center font-display text-3xl font-semibold">
                {t.features.heading}
            </h2>
            <p
                className="mb-12 text-center"
                style={{ color: 'var(--text-secondary)' }}
            >
                {t.features.sub}
            </p>
            <div className="grid gap-5 md:grid-cols-3">
                {t.features.items.map((f, i) => {
                    const Icon = FEATURE_ICONS[i];

                    return (
                        <Card
                            key={f.title}
                            className="border"
                            style={{
                                borderColor: 'var(--border)',
                                background: 'var(--bg-raised)',
                            }}
                        >
                            <CardContent className="p-6">
                                <div
                                    className="mb-4 flex h-9 w-9 items-center justify-center rounded-sm"
                                    style={{
                                        background: 'var(--text-primary)',
                                    }}
                                >
                                    <Icon
                                        className="h-4 w-4"
                                        style={{ color: 'var(--bg-page)' }}
                                    />
                                </div>
                                <h3 className="mb-2 font-semibold">
                                    {f.title}
                                </h3>
                                <p
                                    className="text-sm leading-relaxed"
                                    style={{ color: 'var(--text-secondary)' }}
                                >
                                    {f.desc}
                                </p>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>
        </section>
    );
}

const HOW_ICONS: IconType[] = [Send, Bell, Route, Search, CheckCircle2];

function HowItWorks() {
    const { t } = useI18n();

    return (
        <section
            id="how-it-works"
            className="py-20"
            style={{ background: 'var(--bg-raised)' }}
        >
            <div className="mx-auto max-w-6xl px-6">
                <h2 className="mb-8 text-center font-display text-3xl font-semibold">
                    {t.how.heading}
                </h2>
                <div className="mx-auto mt-12 hidden aspect-square w-full max-w-[760px] md:block">
                    <div className="relative h-full w-full">
                        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" aria-hidden="true">
                            <circle cx="50" cy="50" r="34" fill="none" stroke="var(--border)" strokeWidth="0.8" strokeDasharray="2 1.5" />
                        </svg>
                        <div className="absolute top-1/2 left-1/2 flex h-36 w-36 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-2 text-center shadow-sm" style={{ borderColor: 'var(--accent)', background: 'var(--bg-page)' }}>
                            <Route className="mb-2 h-6 w-6" style={{ color: 'var(--accent)' }} />
                            <span className="px-3 text-sm font-semibold">GRMS case journey</span>
                        </div>
                        {t.how.steps.map((step, index) => {
                            const Icon = HOW_ICONS[index % HOW_ICONS.length];
                            const positions = [
                                { left: '50%', top: '13%' },
                                { left: '84%', top: '35%' },
                                { left: '71%', top: '81%' },
                                { left: '29%', top: '81%' },
                                { left: '16%', top: '35%' },
                            ];
                            const position = positions[index % positions.length];

                            return (
                                <article key={step.title} className="absolute z-10 w-[190px] -translate-x-1/2 -translate-y-1/2 rounded-md border p-3 shadow-sm" style={{ ...position, borderColor: 'var(--border)', background: 'var(--bg-page)' }}>
                                    <div className="mb-2 flex items-center gap-2">
                                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full" style={{ background: 'var(--accent)', color: '#fff' }}>
                                            <Icon className="h-4 w-4" />
                                        </span>
                                        <span className="font-mono text-xs" style={{ color: 'var(--accent)' }}>{String(index + 1).padStart(2, '0')}</span>
                                    </div>
                                    <h3 className="mb-1 text-sm font-semibold">{step.title}</h3>
                                    <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{step.desc}</p>
                                </article>
                            );
                        })}
                    </div>
                </div>
                <div className="mt-8 space-y-4 md:hidden">
                    {t.how.steps.map((step, index) => {
                        const Icon = HOW_ICONS[index % HOW_ICONS.length];

                        return (
                            <article key={step.title} className="flex gap-3 rounded-md border p-4" style={{ borderColor: 'var(--border)', background: 'var(--bg-page)' }}>
                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full" style={{ background: 'var(--accent)', color: '#fff' }}><Icon className="h-4 w-4" /></span>
                                <div>
                                    <span className="font-mono text-xs" style={{ color: 'var(--accent)' }}>{String(index + 1).padStart(2, '0')}</span>
                                    <h3 className="font-semibold">{step.title}</h3>
                                    <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{step.desc}</p>
                                </div>
                            </article>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

function RoadsSlider() {
    const [slide, setSlide] = useState(0);
    const roads = [
        { image: '/images/roads/lesotho-road-1.jpg', caption: 'Mountain roads of Lesotho' },
        { image: '/images/roads/lesotho-road-2.jpg', caption: 'Roads connecting communities' },
        { image: '/images/roads/lesotho-road-3.webp', caption: 'Lesotho road infrastructure' },
    ];

    return (
        <section className="mx-auto max-w-6xl px-6 py-12" aria-label="Lesotho roads">
            <div className="relative overflow-hidden rounded-md border" style={{ borderColor: 'var(--border)' }}>
                <img src={roads[slide].image} alt={roads[slide].caption} className="h-64 w-full object-cover md:h-80" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/70 to-transparent p-5 text-white">
                    <p className="font-medium">{roads[slide].caption}</p>
                    <div className="flex gap-2">
                        {roads.map((road, index) => <button key={road.image} type="button" onClick={() => setSlide(index)} aria-label={`Show road image ${index + 1}`} aria-current={slide === index} className={`h-2.5 w-2.5 rounded-full border border-white ${slide === index ? 'bg-white' : 'bg-transparent'}`} />)}
                    </div>
                </div>
            </div>
        </section>
    );
}

const AUDIENCE_ICONS: IconType[] = [Users, Home, HardHat, ClipboardCheck];

function Audiences() {
    const { t } = useI18n();
    const [active, setActive] = useState('0');

    return (
        <section id="audiences" className="mx-auto max-w-6xl px-6 py-20">
            <h2 className="mb-10 text-center font-display text-3xl font-semibold">
                {t.audiences.heading}
            </h2>
            <Tabs value={active} onValueChange={setActive} className="w-full">
                <TabsList
                    className="mb-8 grid grid-cols-2 md:grid-cols-4"
                    style={{ background: 'var(--bg-raised)' }}
                >
                    {t.audiences.tabs.map((tab, i) => (
                        <TabsTrigger
                            key={tab.label}
                            value={String(i)}
                            className="text-sm"
                        >
                            {tab.label}
                        </TabsTrigger>
                    ))}
                </TabsList>
                {t.audiences.tabs.map((tab, i) => {
                    const Icon = AUDIENCE_ICONS[i];

                    return (
                        <TabsContent key={tab.label} value={String(i)}>
                            <div
                                className="rounded-md border p-8"
                                style={{
                                    borderColor: 'var(--border)',
                                    background: 'var(--bg-raised)',
                                }}
                            >
                                <Icon
                                    className="mb-4 h-6 w-6"
                                    style={{ color: 'var(--accent)' }}
                                />
                                <ul className="space-y-3">
                                    {tab.points.map((p) => (
                                        <li
                                            key={p}
                                            className="flex gap-2 text-sm"
                                            style={{
                                                color: 'var(--text-secondary)',
                                            }}
                                        >
                                            <CheckCircle2
                                                className="mt-0.5 h-4 w-4 shrink-0"
                                                style={{
                                                    color: 'var(--resolved)',
                                                }}
                                            />
                                            <span>{p}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </TabsContent>
                    );
                })}
            </Tabs>
        </section>
    );
}

const SECURITY_ICONS: IconType[] = [ShieldCheck, Lock, FileText];

function Security() {
    const { t } = useI18n();

    return (
        <section
            id="security"
            className="py-20"
            style={{ background: 'var(--bg-inverse)' }}
        >
            <div className="mx-auto max-w-6xl px-6">
                <h2
                    className="mb-10 text-center font-display text-3xl font-semibold"
                    style={{ color: 'var(--text-on-inverse)' }}
                >
                    {t.security.heading}
                </h2>
                <div className="grid gap-6 md:grid-cols-3">
                    {t.security.items.map((it, i) => {
                        const Icon = SECURITY_ICONS[i];

                        return (
                            <div
                                key={it.title}
                                className="rounded-md p-6"
                                style={{ background: 'rgba(255,255,255,0.05)' }}
                            >
                                <Icon
                                    className="mb-3 h-5 w-5"
                                    style={{ color: 'var(--accent)' }}
                                />
                                <h3
                                    className="mb-2 font-semibold"
                                    style={{ color: 'var(--text-on-inverse)' }}
                                >
                                    {it.title}
                                </h3>
                                <p
                                    className="text-sm leading-relaxed"
                                    style={{
                                        color: 'var(--text-on-inverse-secondary)',
                                    }}
                                >
                                    {it.desc}
                                </p>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

function ResolutionRateBar({ rate, size = 'md' }: { rate: number; size?: 'sm' | 'md' }) {
    const h = size === 'sm' ? 'h-1.5' : 'h-2';
    const filled = Math.min(100, Math.max(0, rate));
    const color = filled >= 70 ? 'var(--resolved)' : filled >= 40 ? 'var(--accent)' : 'var(--text-secondary)';

    return (
        <div className={`w-full rounded-full ${h} overflow-hidden`} style={{ background: 'var(--border)' }}>
            <div
                className={`${h} rounded-full transition-all duration-700`}
                style={{ width: `${filled}%`, background: color }}
            />
        </div>
    );
}

function LandingContent() {
    return (
        <>
            <NavBar />
            <main id="main-content" tabIndex={-1}>
                <Hero />
                <RoadsSlider />
                <ReportsSection />
                <HowItWorks />
            </main>
            <Footer />
        </>
    );
}

export default function LandingPage() {
    return (
        <PageShell>
            <LandingContent />
        </PageShell>
    );
}
