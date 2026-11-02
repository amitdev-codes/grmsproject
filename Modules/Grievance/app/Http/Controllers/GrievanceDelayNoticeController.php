<?php

namespace Modules\Grievance\Http\Controllers;

use App\Http\Controllers\Controller;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Grievance\Http\Requests\StoreGrievanceDelayNoticeRequest;
use Modules\Grievance\Models\Grievance;

class GrievanceDelayNoticeController extends Controller
{
    public function index(Request $request): Response
    {
        abort_unless(
            $request->user()->hasRole('Admin')
                || $request->user()->can('grievance_delay_notices.manage'),
            403,
        );

        $search = trim((string) $request->query('search', ''));
        $perPage = min(max((int) $request->query('per_page', 15), 1), 100);
        $grievances = Grievance::query()
            ->whereNotNull('reference_no')
            ->with(['assignedOfficer', 'caseManagement.allocatedInvestigator'])
            ->withCount('delayNotices')
            ->when($search !== '', fn ($query) => $query->where(function ($query) use ($search): void {
                $query->where('reference_no', 'like', "%{$search}%")
                    ->orWhere('tracking_no', 'like', "%{$search}%")
                    ->orWhere('complainant_name', 'like', "%{$search}%");
            }))
            ->latest('created_at')
            ->paginate($perPage)
            ->withQueryString();

        return Inertia::render('Grievance::Grievances/DelayNoticeIndex', [
            'data' => $grievances->getCollection()->map(fn (Grievance $grievance): array => [
                'id' => $grievance->id,
                'reference_no' => $grievance->reference_no,
                'complainant_name' => $grievance->complainant_name,
                'status' => $grievance->status,
                'investigator' => $grievance->caseManagement?->allocatedInvestigator?->name
                    ?? $grievance->assignedOfficer?->name,
                'due_at' => $grievance->resolution_due_at?->toDateString()
                    ?? $grievance->sla_due_at?->toDateString(),
                'delay_notices_count' => $grievance->delay_notices_count,
            ])->values(),
            'meta' => [
                'current_page' => $grievances->currentPage(),
                'from' => $grievances->firstItem(),
                'last_page' => $grievances->lastPage(),
                'per_page' => $grievances->perPage(),
                'to' => $grievances->lastItem(),
                'total' => $grievances->total(),
            ],
            'filters' => ['search' => $search],
            'registeredGrievances' => Grievance::query()
                ->whereNotNull('reference_no')
                ->orderByDesc('created_at')
                ->get(['id', 'reference_no', 'complainant_name'])
                ->map(fn (Grievance $grievance): array => [
                    'id' => $grievance->id,
                    'reference_no' => $grievance->reference_no,
                    'complainant_name' => $grievance->complainant_name,
                ])
                ->values(),
        ]);
    }

    public function create(Request $request, Grievance $grievance): Response
    {
        abort_unless(
            $request->user()->hasRole('Admin')
                || $request->user()->can('grievance_delay_notices.manage'),
            403,
        );
        abort_unless($grievance->reference_no, 422, 'A delay form can be created after formal registration.');

        $grievance->load([
            'assignedOfficer',
            'caseManagement.allocatedInvestigator',
            'delayNotices.createdBy',
        ]);
        $caseManagement = $grievance->caseManagement;

        return Inertia::render('Grievance::Grievances/DelayNotice', [
            'grievance' => [
                'id' => $grievance->id,
                'reference_no' => $grievance->reference_no,
                'complainant_name' => $grievance->complainant_name,
                'complaint_lodged_at' => $grievance->created_at?->toDateString(),
                'investigating_officer_name' => $caseManagement?->allocatedInvestigator?->name
                    ?? $grievance->assignedOfficer?->name,
                'acknowledgement_date' => $caseManagement?->acknowledgement_date?->format('Y-m-d')
                    ?? $grievance->acknowledged_at?->toDateString(),
                'previous_due_at' => $grievance->resolution_due_at?->toDateString()
                    ?? $caseManagement?->proposed_resolution_due_date?->format('Y-m-d')
                    ?? $grievance->sla_due_at?->toDateString(),
            ],
            'delayNotices' => $grievance->delayNotices
                ->sortByDesc('created_at')
                ->map(fn ($notice): array => [
                    'id' => $notice->id,
                    'investigating_officer_name' => $notice->investigating_officer_name,
                    'acknowledgement_date' => $notice->acknowledgement_date?->format('Y-m-d'),
                    'reason' => $notice->reason,
                    'previous_due_at' => $notice->previous_due_at?->toDateString(),
                    'revised_due_at' => $notice->revised_due_at?->toDateString(),
                    'communicated_at' => $notice->communicated_at?->toDateString(),
                    'created_by' => $notice->createdBy?->name,
                    'created_at' => $notice->created_at?->toIso8601String(),
                ])->values(),
        ]);
    }

    public function store(
        StoreGrievanceDelayNoticeRequest $request,
        Grievance $grievance,
    ): RedirectResponse {
        abort_unless($grievance->reference_no, 422, 'A delay form can be created after formal registration.');

        $data = $request->validated();
        $caseManagement = $grievance->caseManagement;
        $previousDueAt = $grievance->resolution_due_at
            ?? $caseManagement?->proposed_resolution_due_date
            ?? $grievance->sla_due_at;

        if ($caseManagement?->acknowledgement_date === null && ! $grievance->acknowledged_at) {
            throw ValidationException::withMessages([
                'acknowledgement_date' => 'Record the grievance acknowledgement before creating a delay form.',
            ]);
        }

        DB::transaction(function () use ($grievance, $request, $data, $caseManagement, $previousDueAt): void {
            $revisedDueAt = Carbon::parse($data['revised_due_at'])->endOfDay();

            $grievance->delayNotices()->create([
                'created_by' => $request->user()->id,
                'reference_no' => $grievance->reference_no,
                'investigating_officer_name' => $data['investigating_officer_name'],
                'complaint_lodged_at' => $grievance->created_at?->toDateString(),
                'acknowledgement_date' => $data['acknowledgement_date'],
                'reason' => $data['reason'],
                'previous_due_at' => $previousDueAt,
                'revised_due_at' => $revisedDueAt,
                'communicated_at' => Carbon::parse($data['communicated_at'])->startOfDay(),
            ]);

            $grievance->update(['resolution_due_at' => $revisedDueAt]);
            $grievance->caseManagement()->updateOrCreate(
                ['grievance_id' => $grievance->id],
                [
                    'proposed_resolution_due_date' => $data['revised_due_at'],
                    'updated_by' => $request->user()->id,
                ],
            );
        });

        return to_route('grievances.delay-notices.create', $grievance)
            ->with('success', 'Appendix 5 delay form recorded and revised due date saved.');
    }
}
