<?php

namespace Modules\Frontend\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Modules\Grievance\Enums\GrievanceStatus;
use Modules\Grievance\Models\Grievance;
use Modules\Master\Models\District;
use Modules\Master\Models\Project;

class PublicAnalyticsService
{
    public function landingData(): array
    {
        return Cache::remember(
            'public_landing_stats',
            now()->addMinutes(5),
            fn (): array => $this->buildLandingData(),
        );
    }

    public function summary(): array
    {
        return ['data' => $this->landingData()];
    }

    public function projectDashboard(): array
    {
        return Cache::remember(
            'public_project_dashboard',
            now()->addMinutes(10),
            fn (): array => $this->buildProjectDashboard(),
        );
    }

    public function regionalDashboard(): array
    {
        return Cache::remember(
            'public_regional_dashboard',
            now()->addMinutes(10),
            fn (): array => $this->buildRegionalDashboard(),
        );
    }

    private function buildLandingData(): array
    {
        $records = Grievance::query()
            ->where('created_at', '>=', now()->startOfYear())
            ->with(['channel:id,name', 'category:id,name_en'])
            ->get(['created_at', 'status', 'closed_at', 'channel_id', 'grievance_category_id']);

        $monthly = array_fill(1, 12, ['received' => 0, 'resolved' => 0]);
        $resolvedStatuses = [
            GrievanceStatus::Resolved->value,
            GrievanceStatus::Closed->value,
        ];
        $inProgressStatuses = [
            GrievanceStatus::InProgress->value,
            GrievanceStatus::Escalated->value,
        ];
        $status = [
            'statusResolved' => 0,
            'statusInProgress' => 0,
            'statusPending' => 0,
        ];
        $resolved = 0;
        $channels = [];
        $categories = [];

        foreach ($records as $record) {
            $channelName = $record->channel?->name ?? 'Other';
            $channels[$channelName] = ($channels[$channelName] ?? 0) + 1;
            $categoryName = $record->category?->name_en ?? 'Other';
            $categories[$categoryName] = ($categories[$categoryName] ?? 0) + 1;
            $month = (int) $record->created_at->format('n');
            $isResolved = in_array($record->status, $resolvedStatuses, true) || $record->closed_at !== null;

            $monthly[$month]['received']++;

            if ($isResolved) {
                $monthly[$month]['resolved']++;
                $resolved++;
                $status['statusResolved']++;

                continue;
            }

            if (in_array($record->status, $inProgressStatuses, true)) {
                $status['statusInProgress']++;
            } else {
                $status['statusPending']++;
            }
        }

        $total = $records->count();
        $months = [];

        foreach ($monthly as $month => $values) {
            $months[] = [
                'month' => date('M', mktime(0, 0, 0, $month, 1)),
                'received' => $values['received'],
                'resolved' => $values['resolved'],
            ];
        }

        return [
            'monthly' => $months,
            'status' => collect($status)
                ->map(fn (int $value, string $key): array => ['key' => $key, 'value' => $value])
                ->values()
                ->all(),
            'resolutionRate' => $total > 0 ? round(($resolved / $total) * 100, 1) : 0,
            'total' => $total,
            'channels' => collect($channels)
                ->map(fn (int $value, string $name): array => ['name' => $name, 'value' => $value])
                ->values()
                ->all(),
            'categories' => collect($categories)
                ->map(fn (int $value, string $name): array => ['name' => $name, 'value' => $value])
                ->values()
                ->all(),
            'projectDashboard' => $this->buildProjectDashboard(),
            'regionalDashboard' => $this->buildRegionalDashboard(),
        ];
    }

    private function buildProjectDashboard(): array
    {
        $resolvedStatuses = [
            GrievanceStatus::Resolved->value,
            GrievanceStatus::Closed->value,
        ];

        return Project::query()
            ->with(['district:id,name', 'projectType:id,name'])
            ->withCount('grievances as total_grievances')
            ->withCount(['grievances as resolved_grievances' => function ($q) use ($resolvedStatuses): void {
                $q->whereIn('status', $resolvedStatuses)->orWhereNotNull('closed_at');
            }])
            ->orderByDesc('total_grievances')
            ->get()
            ->map(function (Project $project): array {
                $total = (int) $project->total_grievances;
                $resolved = (int) $project->resolved_grievances;

                return [
                    'id' => $project->id,
                    'title' => $project->title,
                    'code' => $project->code ?? '',
                    'district' => $project->district?->name ?? '—',
                    'type' => $project->projectType?->name ?? '—',
                    'status' => $project->status ?? 'active',
                    'total_grievances' => $total,
                    'resolved_grievances' => $resolved,
                    'resolution_rate' => $total > 0 ? round(($resolved / $total) * 100, 1) : 0,
                    'total_distance_km' => $project->total_distance_km ? (float) $project->total_distance_km : null,
                ];
            })
            ->all();
    }

    private function buildRegionalDashboard(): array
    {
        $resolvedStatuses = [
            GrievanceStatus::Resolved->value,
            GrievanceStatus::Closed->value,
        ];

        $counts = DB::table('grievances as g')
            ->leftJoin('projects as p', function ($join): void {
                $join->on('g.project_id', '=', 'p.id')->whereNull('p.deleted_at');
            })
            ->selectRaw('COALESCE(g.district_id, p.district_id) as district_id')
            ->selectRaw('count(*) as total_grievances')
            ->selectRaw('SUM(CASE WHEN g.status IN (?, ?) OR g.closed_at IS NOT NULL THEN 1 ELSE 0 END) as resolved_grievances', $resolvedStatuses)
            ->whereNull('g.deleted_at')
            ->whereRaw('COALESCE(g.district_id, p.district_id) IS NOT NULL')
            ->groupByRaw('COALESCE(g.district_id, p.district_id)')
            ->get()
            ->keyBy('district_id');

        return District::query()
            ->get()
            ->map(function (District $district) use ($counts): array {
                $total = (int) ($counts[$district->id]->total_grievances ?? 0);
                $resolved = (int) ($counts[$district->id]->resolved_grievances ?? 0);

                return [
                    'id' => $district->id,
                    'name' => $district->name,
                    'total_grievances' => $total,
                    'resolved_grievances' => $resolved,
                    'pending_grievances' => max(0, $total - $resolved),
                    'resolution_rate' => $total > 0 ? round(($resolved / $total) * 100, 1) : 0,
                ];
            })
            ->sortByDesc('total_grievances')
            ->values()
            ->all();
    }
}
