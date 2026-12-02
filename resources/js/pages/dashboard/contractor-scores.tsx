import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useTranslation } from '@/hooks/use-translation';

interface ContractorScore {
    name: string;
    total: number;
    resolved: number;
    score: number;
}

export function ContractorScores({
    data,
    levels = [],
}: {
    data: ContractorScore[];
    levels?: { level: number; count: number }[];
}) {
    const { t } = useTranslation();
    const sorted = [...(data ?? [])].sort((a, b) => b.score - a.score);
    const maxLevelCount = Math.max(1, ...levels.map((l) => l.count));

    return (
        <Card className="col-span-1">
            <CardHeader>
                <CardTitle>{t('menu.contractor_scores') || 'Contractor Performance'}</CardTitle>
                <CardDescription>
                    {t('menu.contractor_desc') || 'Resolution score per contractor'}
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {sorted.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                        {t('menu.no_data') || 'No data available.'}
                    </p>
                ) : (
                    sorted.map((c) => (
                        <div key={c.name} className="space-y-1.5">
                            <div className="flex items-center justify-between text-sm">
                                <span className="font-medium">{c.name}</span>
                                <span className="font-bold">{c.score}%</span>
                            </div>
                            <Progress value={c.score} className="h-2" />
                            <p className="text-xs text-muted-foreground">
                                {c.resolved} / {c.total} resolved
                            </p>
                        </div>
                    ))
                )}

                <div className="space-y-2 border-t pt-4">
                    <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                        Resolution by level
                    </p>
                    {levels.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            {t('menu.no_data') || 'No data available.'}
                        </p>
                    ) : (
                        levels.map((l) => (
                            <div key={l.level} className="space-y-1">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="font-medium">
                                        Level {l.level}
                                    </span>
                                    <span className="font-bold">{l.count}</span>
                                </div>
                                <Progress
                                    value={(l.count / maxLevelCount) * 100}
                                    className="h-2"
                                />
                            </div>
                        ))
                    )}
                </div>
            </CardContent>
        </Card>
    );
}