<?php

namespace Modules\Report\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Grievance\Models\Grievance;
use Modules\Grievance\Services\ResolutionDraftSanitizer;
use Modules\Report\Http\Requests\InvestigationReportRequest;
use Modules\Report\Models\InvestigationReport;

class InvestigationReportController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        $perPage = min(max((int) $request->query('per_page', 15), 1), 100);
        $sortBy = (string) $request->query('sort', 'report_date');
        $sortBy = in_array($sortBy, [
            'reference_no', 'complainant_name', 'investigating_officer_name',
            'report_date', 'finding',
        ], true) ? $sortBy : 'report_date';
        $sortOrder = $request->query('order') === 'asc' ? 'asc' : 'desc';
        $reports = InvestigationReport::query()
            ->with('updatedBy:id,first_name,middle_name,last_name')
            ->get()
            ->map(fn (InvestigationReport $report): array => [
                'id' => "report-{$report->id}",
                'record_id' => $report->id,
                'source' => 'report',
                'reference_no' => $report->reference_no,
                'complainant_name' => $report->complainant_name,
                'investigating_officer_name' => $report->investigating_officer_name,
                'report_date' => $report->report_date?->format('Y-m-d'),
                'finding' => $report->finding,
                'grievance_details' => $report->grievance_details,
                'investigation_process' => $report->investigation_process,
                'review_details' => $report->review_details,
                'proposed_resolution' => $report->proposed_resolution,
                'updated_by' => $report->updatedBy?->name,
            ]);

        $closedGrievances = Grievance::query()
            ->whereIn('status', ['resolved', 'closed'])
            ->whereNotNull('reference_no')
            ->whereNotIn('id', InvestigationReport::query()->select('grievance_id'))
            ->with([
                'assignedOfficer:id,first_name,middle_name,last_name',
                'workflowActions.fromStep:id,action_type',
                'workflowActions.actor:id,first_name,middle_name,last_name',
                'resolutions.proposedBy:id,first_name,middle_name,last_name',
                'caseManagement.allocatedInvestigator:id,first_name,middle_name,last_name',
                'statusHistories',
            ])
            ->get([
                'id', 'reference_no', 'complainant_name', 'is_anonymous',
                'description', 'assigned_officer_id', 'closed_at', 'updated_at',
            ])
            ->map(fn (Grievance $grievance): array => $this->closedGrievanceRow($grievance));

        $rows = $reports->concat($closedGrievances)
            ->when($search !== '', fn (Collection $items): Collection => $items
                ->filter(fn (array $row): bool => collect([
                    $row['reference_no'],
                    $row['complainant_name'],
                    $row['investigating_officer_name'],
                ])->contains(fn (?string $value): bool => $value !== null
                    && str_contains(mb_strtolower($value), mb_strtolower($search))))
            )
            ->values();

        $rows = $sortOrder === 'asc'
            ? $rows->sortBy($sortBy)->values()
            : $rows->sortByDesc($sortBy)->values();
        $page = max(1, $request->integer('page', 1));
        $total = $rows->count();
        $reports = new LengthAwarePaginator(
            $rows->forPage($page, $perPage)->values(),
            $total,
            $perPage,
            $page,
            ['path' => $request->url(), 'query' => $request->query()],
        );

        return Inertia::render('Report::InvestigationReports/Index', [
            'data' => $reports->items(),
            'meta' => [
                'current_page' => $reports->currentPage(),
                'from' => $reports->firstItem(),
                'last_page' => $reports->lastPage(),
                'per_page' => $reports->perPage(),
                'to' => $reports->lastItem(),
                'total' => $reports->total(),
            ],
            'filters' => ['search' => $search],
            'permissions' => [
                'create' => $request->user()->can('investigation_reports.create'),
                'edit' => $request->user()->can('investigation_reports.edit'),
                'delete' => $request->user()->can('investigation_reports.delete'),
            ],
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function closedGrievanceRow(Grievance $grievance): array
    {
        $investigationActions = $grievance->workflowActions
            ->filter(fn ($action): bool => $action->fromStep?->action_type === 'investigation')
            ->sortBy('created_at')
            ->values();
        $investigatorAction = $investigationActions->last();
        $investigator = $investigatorAction?->actor
            ?? $grievance->resolutions->sortByDesc('created_at')->first()?->proposedBy
            ?? $grievance->caseManagement?->allocatedInvestigator
            ?? $grievance->assignedOfficer;
        $finding = $investigationActions
            ->reverse()
            ->map(fn ($action): ?string => $this->actionFinding($action->data ?? []))
            ->first(fn (?string $value): bool => filled($value));
        $resolution = $grievance->resolutions->sortByDesc('created_at')->first();
        $finding ??= $resolution
            ? trim(html_entity_decode(strip_tags($resolution->resolution_text), ENT_QUOTES | ENT_HTML5))
            : null;
        $finding ??= $grievance->status === 'closed' ? 'Closed' : 'Resolved';
        $reportDate = $investigatorAction?->created_at
            ?? $grievance->closed_at
            ?? $grievance->statusHistories
                ->whereIn('to_status', ['resolved', 'closed'])
                ->sortByDesc('created_at')
                ->first()?->created_at
            ?? $grievance->updated_at;

        return [
            'id' => "grievance-{$grievance->id}",
            'record_id' => $grievance->id,
            'source' => 'closed_grievance',
            'reference_no' => $grievance->reference_no,
            'complainant_name' => $grievance->is_anonymous
                ? null
                : $grievance->complainant_name,
            'investigating_officer_name' => $investigator?->name ?? '—',
            'report_date' => $reportDate?->format('Y-m-d'),
            'finding' => $finding,
            'grievance_details' => $this->sanitizeReportContent($grievance->description),
            'investigation_process' => $this->sanitizeReportContent($investigationActions
                ->flatMap(fn ($action) => $action->data['investigation_activities'] ?? [])
                ->pluck('description')
                ->filter()
                ->implode("\n")),
            'review_details' => $this->sanitizeReportContent($investigationActions
                ->flatMap(fn ($action) => $action->data['investigation_activities'] ?? [])
                ->pluck('findings')
                ->filter()
                ->implode("\n")),
            'proposed_resolution' => $resolution
                ? $this->sanitizeReportContent($resolution->resolution_text)
                : null,
            'updated_by' => null,
        ];
    }

    private function sanitizeReportContent(?string $content): ?string
    {
        return $content === null
            ? null
            : app(ResolutionDraftSanitizer::class)->sanitize($content);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    private function actionFinding(array $data): ?string
    {
        foreach ([
            $data['finding'] ?? null,
            $data['resolution_description'] ?? null,
            $data['not_resolved_reason'] ?? null,
        ] as $value) {
            if (is_string($value) && trim($value) !== '') {
                return trim($value);
            }
        }

        foreach (array_reverse($data['investigation_activities'] ?? []) as $activity) {
            if (is_array($activity) && is_string($activity['findings'] ?? null)
                && trim($activity['findings']) !== '') {
                return trim($activity['findings']);
            }
        }

        return null;
    }

    public function create(): Response
    {
        return Inertia::render('Report::InvestigationReports/Form', [
            'report' => null,
            ...$this->formOptions(),
        ]);
    }

    public function store(InvestigationReportRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $grievance = $this->formalGrievance((int) $data['grievance_id']);

        $report = InvestigationReport::query()->create([
            ...$data,
            'reference_no' => $grievance->reference_no,
            'complainant_name' => $grievance->complainant_name,
            'created_by' => $request->user()->id,
            'updated_by' => $request->user()->id,
        ]);

        return to_route('investigation-reports.show', $report)
            ->with('success', 'Appendix 6 investigation report created.');
    }

    public function show(InvestigationReport $investigationReport): Response
    {
        return Inertia::render('Report::InvestigationReports/Show', [
            'report' => $investigationReport->load('grievance:id,reference_no')->only([
                'id', 'reference_no', 'complainant_name', 'investigating_officer_name',
                'report_date', 'grievance_details', 'investigation_process',
                'review_details', 'finding', 'proposed_resolution', 'created_at',
            ]),
            'permissions' => [
                'edit' => request()->user()->can('investigation_reports.edit'),
                'delete' => request()->user()->can('investigation_reports.delete'),
            ],
        ]);
    }

    public function edit(InvestigationReport $investigationReport): Response
    {
        return Inertia::render('Report::InvestigationReports/Form', [
            'report' => $investigationReport,
            ...$this->formOptions(),
        ]);
    }

    public function update(
        InvestigationReportRequest $request,
        InvestigationReport $investigationReport,
    ): RedirectResponse {
        $data = $request->validated();
        $grievance = $this->formalGrievance((int) $data['grievance_id']);

        $investigationReport->update([
            ...$data,
            'reference_no' => $grievance->reference_no,
            'complainant_name' => $grievance->complainant_name,
            'updated_by' => $request->user()->id,
        ]);

        return to_route('investigation-reports.show', $investigationReport)
            ->with('success', 'Appendix 6 investigation report updated.');
    }

    public function destroy(InvestigationReport $investigationReport): RedirectResponse
    {
        $investigationReport->delete();

        return to_route('investigation-reports.index')
            ->with('success', 'Investigation report deleted.');
    }

    private function formOptions(): array
    {
        $grievances = Grievance::query()
            ->whereNotNull('reference_no')
            ->with([
                'assignedOfficer:id,first_name,middle_name,last_name',
                'caseManagement.allocatedInvestigator:id,first_name,middle_name,last_name',
            ])
            ->latest('created_at')
            ->get(['id', 'reference_no', 'complainant_name', 'description', 'assigned_officer_id'])
            ->map(fn (Grievance $grievance): array => [
                'id' => $grievance->id,
                'reference_no' => $grievance->reference_no,
                'complainant_name' => $grievance->complainant_name,
                'details' => $grievance->description,
                'investigator' => $grievance->caseManagement?->allocatedInvestigator?->name
                    ?? $grievance->assignedOfficer?->name,
            ]);

        return ['grievances' => $grievances];
    }

    private function formalGrievance(int $id): Grievance
    {
        $grievance = Grievance::query()->findOrFail($id);
        abort_unless($grievance->reference_no, 422, 'An A6 report requires a formally registered grievance.');

        return $grievance;
    }
}
