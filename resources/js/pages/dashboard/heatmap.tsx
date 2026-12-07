import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { useTranslation } from '@/hooks/use-translation';

interface HeatmapCell {
    district: string;
    category: string;
    count: number;
}

const DISTRICT_COLORS = [
    '#2563eb', '#16a34a', '#dc2626', '#d97706', '#7c3aed',
    '#0891b2', '#db2777', '#65a30d', '#ea580c', '#4f46e5',
];

export function Heatmap({ data }: { data: HeatmapCell[] }) {
    const { t } = useTranslation();
    const districts = Array.from(new Set((data ?? []).map((d) => d.district)));
    const categories = Array.from(new Set((data ?? []).map((d) => d.category)));
    const max = Math.max(...(data ?? []).map((d) => d.count), 1);

    const getCell = (district: string, category: string) =>
        (data ?? []).find((d) => d.district === district && d.category === category)?.count ?? 0;

    return (
        <Card className="col-span-1">
            <CardHeader>
                <CardTitle>{t('menu.heatmap') || 'Complaint Heatmap'}</CardTitle>
                <CardDescription>
                    {t('menu.heatmap_desc') || 'District × Category complaint density'}
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="w-full overflow-x-auto">
                    <table className="w-full min-w-max border-separate border-spacing-0 text-xs">
                        <thead>
                            <tr>
                                <th className="sticky left-0 border border-border/60 bg-card p-2 text-left font-medium">District / Category</th>
                                {categories.map((c) => (
                                    <th key={c} className="max-w-40 whitespace-normal border border-border/60 bg-muted/20 p-2 font-medium">
                                        {c}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {districts.map((district, districtIndex) => (
                                <tr key={district}>
                                    <td className="sticky left-0 border border-border/60 bg-card p-2 font-medium">{district}</td>
                                    {categories.map((category) => {
                                        const value = getCell(district, category);
                                        return (
                                            <td key={category} className="border border-border/60 p-1">
                                                <div
                                                    className="flex h-8 items-center justify-center rounded font-medium"
                                                    style={{
                                                        backgroundColor:
                                                            value === 0
                                                                ? 'hsl(var(--muted) / 0.3)'
                                                                : `${DISTRICT_COLORS[districtIndex % DISTRICT_COLORS.length]}${Math.round(30 + (value / max) * 170).toString(16).padStart(2, '0')}`,
                                                        color:
                                                            value > max * 0.58
                                                                ? '#fff'
                                                                : 'hsl(var(--foreground))',
                                                    }}
                                                >
                                                    {value || ''}
                                                </div>
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </CardContent>
        </Card>
    );
}
