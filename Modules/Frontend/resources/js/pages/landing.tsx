import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Combobox } from '@/components/ui/combobox';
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
    MessageSquareText,
    UserCheck,
    Send,
    Search,
    Mic,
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
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts';
import type { IconType } from './site-shared';
import {
    PageShell,
    NavBar,
    Footer,
    MountainRoadBackdrop,
    RoadWatermark,
    RoadDivider,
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
const RATIO_COLORS = ['var(--resolved)', 'var(--border)'];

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
    const [categories, setCategories] = useState<
        { value: string; label: string }[]
    >([]);
    const [selectedCategory, setSelectedCategory] = useState<string>('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;
        fetch('/api/v1/grievance-categories')
            .then((res) => {
                if (!res.ok) {
throw new Error('Failed to load categories');
}

                return res.json();
            })
            .then((json) => {
                if (cancelled) {
return;
}

                const data = json.data ?? json;
                setCategories(
                    data.map(
                        (c: {
                            id: number;
                            name: string;
                            is_sensitive: boolean;
                        }) => ({
                            value: String(c.id),
                            label: c.is_sensitive
                                ? `${c.name} (Sensitive)`
                                : c.name,
                        }),
                    ),
                );
            })
            .catch(() => {
                if (!cancelled) {
setCategories([]);
}
            })
            .finally(() => {
                if (!cancelled) {
setLoading(false);
}
            });

        return () => {
            cancelled = true;
        };
    }, []);

    const grievanceUrl = selectedCategory
        ? `${FILE_GRIEVANCE_URL}?category=${selectedCategory}`
        : FILE_GRIEVANCE_URL;

    return (
        <section className="relative overflow-hidden">
            <MountainRoadBackdrop />
            <div className="relative mx-auto grid min-w-0 max-w-6xl items-center gap-8 px-6 pt-10 pb-16 md:grid-cols-2 md:gap-12 md:pt-16 md:pb-24">
                <div className="min-w-0">
                    <Badge
                        variant="outline"
                        className="mb-5 max-w-full whitespace-normal text-balance font-mono text-xs"
                        style={{
                            borderColor: 'var(--accent)',
                            color: 'var(--accent-dark)',
                            background: 'var(--bg-raised)',
                        }}
                    >
                        {t.hero.eyebrow}
                    </Badge>
                    <h1 className="mb-6 font-display text-4xl leading-[1.1] font-semibold md:text-5xl">
                        {settings.project_name ?? t.hero.headline[0]}
                    </h1>
                    <p
                        className="mb-8 max-w-lg text-lg"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        {settings.description ?? settings.tagline ?? t.hero.sub}
                    </p>
                    <div className="mb-4 max-w-md">
                        <Combobox
                            options={categories}
                            value={selectedCategory}
                            onChange={setSelectedCategory}
                            placeholder={t.combobox.placeholder}
                            searchPlaceholder={t.combobox.searchPlaceholder}
                            emptyText={t.combobox.emptyText}
                            loading={loading}
                            disabled={false}
                        />
                    </div>
                    <div className="mb-8 flex flex-wrap gap-3">
                        <Button
                            asChild
                            size="lg"
                            style={{
                                background: 'var(--accent)',
                                color: '#FFFFFF',
                            }}
                        >
                            <Link href={grievanceUrl}>
                                {t.hero.ctaPrimary}
                                <ArrowRight className="ml-1.5 h-4 w-4" />
                            </Link>
                        </Button>

                        <Button
                            size="lg"
                            variant="outline"
                            style={{
                                borderColor: 'var(--text-primary)',
                                color: 'var(--text-primary)',
                            }}
                            onClick={() =>
                                document
                                    .getElementById('how-it-works')
                                    ?.scrollIntoView({
                                        behavior: 'smooth',
                                    })
                            }
                        >
                            {t.hero.ctaSecondary}
                        </Button>
                        <Button asChild size="lg" variant="outline">
                            <Link href={VOICE_GRIEVANCE_URL}>
                                <Mic className="mr-1.5 h-4 w-4" />
                                {t.voicePage.title}
                            </Link>
                        </Button>
                    </div>
                    <p
                        className="text-sm"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        {t.hero.trust}
                    </p>
                </div>
                <div className="min-w-0">
                    <TicketMockup />
                </div>
            </div>
        </section>
    );
}

function ChartCard({
    title,
    children,
}: {
    title: string;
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
            <h3 className="mb-4 text-sm font-semibold">{title}</h3>
            {children}
        </div>
    );
}

function ResolutionChart() {
    const { t } = useI18n();
    const stats = useLandingStats();
    const monthlyData = stats?.monthly ?? [];
    const cumulativeData = getCumulativeData(monthlyData);
    const resolutionRate = Math.max(
        0,
        Math.min(100, Math.round(stats?.resolutionRate ?? 0)),
    );
    const tooltipStyle = {
        background: 'var(--bg-page)',
        border: '1px solid var(--border)',
        borderRadius: 6,
        color: 'var(--text-primary)',
        fontSize: 13,
    };
    const statusData = (stats?.status ?? []).map((d) => ({
        name: t.chart[
            d.key as 'statusResolved' | 'statusInProgress' | 'statusPending'
        ],
        value: d.value,
    }));
    const ratioData = [
        { name: t.chart.resolvedLabel, value: resolutionRate },
        { name: t.chart.unresolved, value: 100 - resolutionRate },
    ];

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

                {/* Monthly received vs resolved */}
                <ChartCard
                    title={`${t.chart.legendReceived} / ${t.chart.legendResolved} — month by month`}
                >
                    <div style={{ width: '100%', height: 280 }}>
                        <ResponsiveContainer>
                            <BarChart data={monthlyData} barGap={6}>
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    stroke="var(--border)"
                                    vertical={false}
                                />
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

                <div className="mt-5 grid gap-5 md:grid-cols-3">
                    {/* Cumulative year-to-date trend */}
                    <ChartCard title={t.chart.trendHeading}>
                        <div style={{ width: '100%', height: 220 }}>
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
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="var(--border)"
                                        vertical={false}
                                    />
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

                    {/* Status breakdown */}
                    <ChartCard title={t.chart.statusHeading}>
                        <div style={{ width: '100%', height: 220 }}>
                            <ResponsiveContainer>
                                <PieChart>
                                    <Pie
                                        data={statusData}
                                        dataKey="value"
                                        nameKey="name"
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={75}
                                        label={{
                                            fontSize: 11,
                                            fill: 'var(--text-secondary)',
                                        }}
                                    >
                                        {statusData.map((_, i) => (
                                            <Cell
                                                key={i}
                                                fill={
                                                    STATUS_COLORS[
                                                        i % STATUS_COLORS.length
                                                    ]
                                                }
                                            />
                                        ))}
                                    </Pie>
                                    <Tooltip contentStyle={tooltipStyle} />
                                    <Legend
                                        wrapperStyle={{
                                            fontSize: 11,
                                            color: 'var(--text-secondary)',
                                        }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </ChartCard>

                    {/* Resolution rate donut with center % */}
                    <ChartCard title={t.chart.ratioHeading}>
                        <div
                            className="relative"
                            style={{ width: '100%', height: 220 }}
                        >
                            <ResponsiveContainer>
                                <PieChart>
                                    <Pie
                                        data={ratioData}
                                        dataKey="value"
                                        nameKey="name"
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={55}
                                        outerRadius={75}
                                        startAngle={90}
                                        endAngle={-270}
                                    >
                                        {ratioData.map((_, i) => (
                                            <Cell
                                                key={i}
                                                fill={RATIO_COLORS[i]}
                                            />
                                        ))}
                                    </Pie>
                                    <Tooltip contentStyle={tooltipStyle} />
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                                <span
                                    className="font-display text-2xl font-semibold"
                                    style={{ color: 'var(--resolved)' }}
                                >
                                    {resolutionRate}%
                                </span>
                                <span
                                    className="text-[11px]"
                                    style={{ color: 'var(--text-secondary)' }}
                                >
                                    {t.chart.resolvedLabel}
                                </span>
                            </div>
                        </div>
                    </ChartCard>
                </div>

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
                <RoadDivider />
                <div className="mt-4 grid gap-6 md:grid-cols-5">
                    {t.how.steps.map((s, i) => {
                        const Icon = HOW_ICONS[i];
                        const isLast = i === t.how.steps.length - 1;

                        return (
                            <div key={s.title}>
                                <div
                                    className="mb-3 flex h-10 w-10 items-center justify-center rounded-full"
                                    style={{
                                        background: isLast
                                            ? 'var(--resolved)'
                                            : 'var(--accent)',
                                    }}
                                >
                                    <Icon
                                        className="h-4.5 w-4.5"
                                        style={{ color: '#fff' }}
                                    />
                                </div>
                                <span
                                    className="font-mono text-xs"
                                    style={{ color: 'var(--accent)' }}
                                >
                                    {String(i + 1).padStart(2, '0')}
                                </span>
                                <h3 className="mt-1 mb-2 font-semibold">
                                    {s.title}
                                </h3>
                                <p
                                    className="text-sm leading-relaxed"
                                    style={{ color: 'var(--text-secondary)' }}
                                >
                                    {s.desc}
                                </p>
                            </div>
                        );
                    })}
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

function CTA() {
    const { t } = useI18n();

    return (
        <section className="relative overflow-hidden">
            <RoadWatermark />
            <div className="relative mx-auto max-w-6xl px-6 py-20 text-center">
                <MessageSquareText
                    className="mx-auto mb-6 h-8 w-8"
                    style={{ color: 'var(--accent)' }}
                />
                <h2 className="mb-4 font-display text-3xl font-semibold md:text-4xl">
                    {t.cta.heading}
                </h2>
                <p
                    className="mx-auto mb-8 max-w-md"
                    style={{ color: 'var(--text-secondary)' }}
                >
                    {t.cta.sub}
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                    <Button
                        asChild
                        size="lg"
                        style={{
                            background: 'var(--accent)',
                            color: '#FFFFFF',
                        }}
                    >
                        <Link href={FILE_GRIEVANCE_URL}>
                            {t.cta.button}{' '}
                            <ArrowRight className="ml-1 h-4 w-4" />
                        </Link>
                    </Button>
                    <Button asChild size="lg" variant="outline">
                        <Link href={VOICE_GRIEVANCE_URL}>
                            <Mic className="mr-1 h-4 w-4" />
                            {t.voicePage.title}
                        </Link>
                    </Button>
                </div>
            </div>
        </section>
    );
}

function LandingContent() {
    return (
        <>
            <NavBar />
            <main id="main-content" tabIndex={-1}>
                <Hero />
                <ResolutionChart />
                <ProblemSolution />
                <Features />
                <HowItWorks />
                <Audiences />
                <Security />
                <CTA />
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
