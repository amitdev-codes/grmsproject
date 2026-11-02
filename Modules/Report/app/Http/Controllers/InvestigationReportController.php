<?php

namespace Modules\Report\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Grievance\Models\Grievance;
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
            ->with('updatedBy:id,name')
            ->when($search !== '', fn ($query) => $query->where(function ($query) use ($search): void {
                $query->where('reference_no', 'like', "%{$search}%")
                    ->orWhere('complainant_name', 'like', "%{$search}%")
                    ->orWhere('investigating_officer_name', 'like', "%{$search}%");
            }))
            ->orderBy($sortBy, $sortOrder)
            ->paginate($perPage)
            ->withQueryString();

        return Inertia::render('Report::InvestigationReports/Index', [
            'data' => $reports->getCollection()->map(fn (InvestigationReport $report): array => [
                'id' => $report->id,
                'reference_no' => $report->reference_no,
                'complainant_name' => $report->complainant_name,
                'investigating_officer_name' => $report->investigating_officer_name,
                'report_date' => $report->report_date?->format('Y-m-d'),
                'finding' => $report->finding,
                'updated_by' => $report->updatedBy?->name,
            ])->values(),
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
            ->with(['assignedOfficer:id,name', 'caseManagement.allocatedInvestigator:id,name'])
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
