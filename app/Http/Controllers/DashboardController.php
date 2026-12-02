<?php

namespace App\Http\Controllers;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Grievance\Enums\GrievanceStatus;
use Modules\Grievance\Models\Grievance;
use Modules\Grievance\Models\GrievanceCategory;
use Modules\Grievance\Models\GrievanceChannel;
use Modules\Grievance\Services\Ai\AiDashboardSummaryService;
use Modules\Grievance\Services\Ai\AiSummaryException;
use Modules\Master\Models\District;
use Modules\Master\Models\Division;
use Modules\Master\Models\Project;

class DashboardController
{
    public function index(): Response
    {
        return Inertia::render('dashboard/index', $this->dashboardData());
    }

    public function analytics(): Response
    {
        return Inertia::render('dashboard/analytics', $this->dashboardData());
    }

    public function reports(): Response
    {
        return Inertia::render('dashboard/reports', $this->dashboardData());
    }

    public function aiSummary(AiDashboardSummaryService $summaryService): RedirectResponse
    {
        try {
            $summary = $summaryService->generate($this->dashboardData());

            return back()->with('ai_summary', $summary);
        } catch (AiSummaryException $exception) {
            report($exception);

            return back()->with('ai_error', $exception->getMessage());
        } catch (ConnectionException) {
            return back()->with(
                'ai_error',
                'The AI provider could not be reached. Check provider configuration and connectivity, then retry.',
            );
        }
    }

    public function data(): array
    {
        return $this->dashboardData();
    }

    protected function dashboardData(): array
    {
        [$yearExpression, $monthExpression] = $this->periodExpressions();
        $total = Grievance::count();
        $resolved = Grievance::where('status', GrievanceStatus::Resolved->value)->count();
        $inProgress = Grievance::where('status', GrievanceStatus::InProgress->value)->count();
        $pending = Grievance::whereIn('status', [
            GrievanceStatus::Submitted->value,
            GrievanceStatus::Acknowledged->value,
            GrievanceStatus::AllocatedDivision->value,
            GrievanceStatus::AllocatedSection->value,
            GrievanceStatus::AssignedOfficer->value,
            GrievanceStatus::Assigned->value,
        ])->count();
        $escalated = Grievance::where('status', GrievanceStatus::Escalated->value)->count();
        $closed = Grievance::where('status', GrievanceStatus::Closed->value)->count();
        $rejected = Grievance::where('status', GrievanceStatus::Rejected->value)->count();

        // Trends by month (last 12 months)
        $monthlyTrends = Grievance::selectRaw("
                {$yearExpression} as year,
                {$monthExpression} as month,
                count(*) as count
            ")
            ->where('created_at', '>=', now()->subMonths(12))
            ->groupBy('year', 'month')
            ->orderBy('year')
            ->orderBy('month')
            ->get()
            ->map(function ($row) {
                $months = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

                return [
                    'month' => $months[(int) $row->month].' '.$row->year,
                    'count' => $row->count,
                ];
            });

        // Trends by issue type (category)
        $byIssueType = GrievanceCategory::withCount('grievances')
            ->get()
            ->map(fn ($c) => ['name' => $c->name_en, 'count' => $c->grievances_count]);

        // Location may be stored on the grievance or inherited from its project.
        $locationCounts = DB::table('grievances as g')
            ->leftJoin('projects as p', 'g.project_id', '=', 'p.id')
            ->leftJoin('districts as grievance_district', 'g.district_id', '=', 'grievance_district.id')
            ->leftJoin('districts as project_district', 'p.district_id', '=', 'project_district.id');

        $districtCounts = (clone $locationCounts)
            ->selectRaw('COALESCE(g.district_id, p.district_id) as district_id, count(*) as count')
            ->whereRaw('COALESCE(g.district_id, p.district_id) IS NOT NULL')
            ->groupByRaw('COALESCE(g.district_id, p.district_id)')
            ->pluck('count', 'district_id');

        $byRegion = District::orderBy('name')
            ->get()
            ->map(fn (District $district) => [
                'name' => $district->name,
                'count' => (int) ($districtCounts[$district->id] ?? 0),
            ]);

        // Analytics "By Region" groups grievances by division, including the
        // division inherited from the selected project's district.
        $divisionCounts = (clone $locationCounts)
            ->selectRaw('COALESCE(g.division_id, p.division_id, grievance_district.division_id, project_district.division_id) as division_id, count(*) as count')
            ->whereRaw('COALESCE(g.division_id, p.division_id, grievance_district.division_id, project_district.division_id) IS NOT NULL')
            ->groupByRaw('COALESCE(g.division_id, p.division_id, grievance_district.division_id, project_district.division_id)')
            ->pluck('count', 'division_id');

        $byDivision = Division::orderBy('name')
            ->get()
            ->map(fn (Division $division) => [
                'name' => $division->name,
                'count' => (int) ($divisionCounts[$division->id] ?? 0),
            ]);

        // Heatmap data: district x category matrix
        $heatmap = DB::table('grievances')
            ->join('grievance_categories', 'grievances.grievance_category_id', '=', 'grievance_categories.id')
            ->join('districts', 'grievances.district_id', '=', 'districts.id')
            ->selectRaw('districts.name as district, grievance_categories.name_en as category, count(*) as count')
            ->groupBy('districts.name', 'grievance_categories.name_en')
            ->get();

        // Contractor-wise performance score (via projects → contractor)
        $contractorScores = DB::table('grievances')
            ->join('projects', 'grievances.project_id', '=', 'projects.id')
            ->join('service_providers as sp', 'projects.contractor_id', '=', 'sp.id')
            ->selectRaw('sp.name as name, count(*) as total,
                SUM(CASE WHEN grievances.status = ? THEN 1 ELSE 0 END) as resolved',
                [GrievanceStatus::Resolved->value])
            ->groupBy('sp.name')
            ->get()
            ->map(function ($row) {
                $rate = $row->total > 0 ? round(($row->resolved / $row->total) * 100, 1) : 0;

                return [
                    'name' => $row->name,
                    'total' => $row->total,
                    'resolved' => $row->resolved,
                    'score' => $rate,
                ];
            })
            ->sortByDesc('score')
            ->values();

        // Resolution level — the workflow step at which grievances were resolved/closed
        $resolutionLevels = DB::table('grievances')
            ->join('grievance_workflow_steps as ws', 'grievances.current_workflow_step_id', '=', 'ws.id')
            ->whereIn('grievances.status', [
                GrievanceStatus::Resolved->value,
                GrievanceStatus::Closed->value,
            ])
            ->selectRaw('ws.step_number as level, count(*) as count')
            ->groupBy('ws.step_number')
            ->orderBy('ws.step_number')
            ->get()
            ->map(fn ($row) => [
                'level' => (int) $row->level,
                'count' => (int) $row->count,
            ])
            ->values();

        // Monthly compliance reports (resolved / total rate)
        $compliance = Grievance::selectRaw("
                {$yearExpression} as year,
                {$monthExpression} as month,
                SUM(CASE WHEN status = ? THEN 1 ELSE 0 END) as resolved,
                count(*) as total
            ", [GrievanceStatus::Resolved->value])
            ->where('created_at', '>=', now()->subMonths(12))
            ->groupBy('year', 'month')
            ->orderBy('year')
            ->orderBy('month')
            ->get()
            ->map(function ($row) {
                $months = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                $rate = $row->total > 0 ? round(($row->resolved / $row->total) * 100, 1) : 0;

                return [
                    'month' => $months[(int) $row->month].' '.$row->year,
                    'resolved' => $row->resolved,
                    'total' => $row->total,
                    'rate' => $rate,
                ];
            });

        // Intake channels
        $byChannel = GrievanceChannel::withCount('grievances')
            ->get()
            ->map(fn ($c) => ['name' => $c->name, 'count' => $c->grievances_count]);

        // Projects dashboard (registered grievances per project)
        $projects = Project::query()
            ->with('district')
            ->withCount('grievances as total_grievances')
            ->withCount(['grievances as resolved_grievances' => function ($q): void {
                $q->where('status', GrievanceStatus::Resolved->value)
                    ->orWhereNotNull('closed_at');
            }])
            ->orderByDesc('total_grievances')
            ->get()
            ->map(fn (Project $p) => [
                'name' => $p->title,
                'district' => $p->district?->name ?? 'Unknown',
                'total' => (int) $p->total_grievances,
                'resolved' => (int) $p->resolved_grievances,
            ])
            ->values();

        // Summary cards
        $summary = [
            'total' => $total,
            'resolved' => $resolved,
            'pending' => $pending,
            'closed' => $closed,
            'rejected' => $rejected,
            'escalated' => $escalated,
            'in_progress' => $inProgress,
            'resolution_rate' => $total > 0 ? round(($resolved / $total) * 100, 1) : 0,
        ];

        // Action accepted by complainant (satisfaction follow-up)
        $complainantAcceptance = [
            'accepted' => (int) Grievance::where('complainant_satisfaction', 'satisfied')->count(),
            'not_accepted' => (int) Grievance::where('complainant_satisfaction', 'not_satisfied')->count(),
            'pending_review' => (int) Grievance::whereNull('complainant_satisfaction')->count(),
        ];

        return [
            'ai_summary_enabled' => (bool) config('grievance.ai.enabled', false),
            'summary' => $summary,
            'complainant_acceptance' => $complainantAcceptance,
            'monthly_trends' => $monthlyTrends,
            'by_issue_type' => $byIssueType,
            'by_region' => $byRegion,
            'by_division' => $byDivision,
            'by_channel' => $byChannel,
            'projects' => $projects,
            'heatmap' => $heatmap,
            'contractor_scores' => $contractorScores,
            'resolution_levels' => $resolutionLevels,
            'compliance' => $compliance,
        ];
    }

    /**
     * @return array{string, string}
     */
    private function periodExpressions(): array
    {
        return match (DB::connection()->getDriverName()) {
            'sqlite' => ["strftime('%Y', created_at)", "strftime('%m', created_at)"],
            'mysql', 'mariadb' => ['YEAR(created_at)', 'MONTH(created_at)'],
            'sqlsrv' => ['DATEPART(year, created_at)', 'DATEPART(month, created_at)'],
            default => ['EXTRACT(YEAR FROM created_at)', 'EXTRACT(MONTH FROM created_at)'],
        };
    }
}
