import { DISTRICT_COLORS } from '../../constants/landing-page/chart-colors';
import type { MonthlyRow } from '../../types/report';

/**
 * Adds a `fill` colour to every entry so recharts colours each bar / slice
 * itself (replaces the deprecated <Cell>). Use the result for rendering only;
 * pass the original array to ChartCard so CSV exports have no `fill` column.
 */
export function withColors<T extends object>(
    items: T[],
): (T & { fill: string })[] {
    return items.map((item, index) => ({
        ...item,
        fill: DISTRICT_COLORS[index % DISTRICT_COLORS.length],
    }));
}

export function getCumulativeData(monthly: MonthlyRow[]): MonthlyRow[] {
    return monthly.reduce<MonthlyRow[]>((acc, item) => {
        const previous = acc[acc.length - 1] ?? { received: 0, resolved: 0 };

        acc.push({
            month: item.month,
            received: previous.received + item.received,
            resolved: previous.resolved + item.resolved,
        });

        return acc;
    }, []);
}

export function truncate(value: string, max = 12): string {
    return value.length > max ? value.substring(0, max) + '…' : value;
}
