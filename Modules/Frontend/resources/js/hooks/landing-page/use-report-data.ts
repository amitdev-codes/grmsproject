import { useMemo } from 'react';
import { useLandingStats } from '../../pages/site-shared';
import { getCumulativeData, truncate } from '../../utils/landing-page/chart-data';

export function useReportData() {
    const stats = useLandingStats();

    return useMemo(() => {
        const monthlyData = stats?.monthly ?? [];
        const channelData = stats?.channels ?? [];
        const categoryData = stats?.categories ?? [];

        const regions = (stats?.regionalDashboard ?? []).filter(
            (r) => r.total_grievances > 0,
        );
        const projects = (stats?.projectDashboard ?? []).filter(
            (p) => p.total_grievances > 0,
        );

        const regionBarData = regions.map((r) => ({
            name: truncate(r.name),
            fullName: r.name,
            received: r.total_grievances,
            resolved: r.resolved_grievances,
            pending: r.pending_grievances,
        }));

        const projectCountMap = new Map<string, number>();
        projects.forEach((p) => {
            projectCountMap.set(
                p.district,
                (projectCountMap.get(p.district) ?? 0) + 1,
            );
        });
        const projectCountByRegionData = [...projectCountMap.entries()]
            .map(([name, count]) => ({
                name: truncate(name),
                fullName: name,
                count,
            }))
            .sort((a, b) => b.count - a.count);

        const totalPending = projects.reduce(
            (sum, p) =>
                sum + Math.max(0, p.total_grievances - p.resolved_grievances),
            0,
        );
        const totalResolved = projects.reduce(
            (sum, p) => sum + p.resolved_grievances,
            0,
        );

        return {
            monthlyData,
            cumulativeData: getCumulativeData(monthlyData),
            channelData,
            categoryData,
            regionBarData,
            projectCountByRegionData,
            totalPending,
            totalResolved,
        };
    }, [stats]);
}
