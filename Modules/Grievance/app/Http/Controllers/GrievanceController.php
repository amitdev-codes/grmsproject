<?php

namespace Modules\Grievance\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;
use Inertia\Response;
use Maatwebsite\Excel\Facades\Excel;
use Modules\Frontend\Services\SimilarGrievanceFinder;
use Modules\Grievance\DataTransferObjects\GrievanceIntakeData;
use Modules\Grievance\Exports\GrievancesExport;
use Modules\Grievance\Http\Requests\BulkDeleteGrievanceRequest;
use Modules\Grievance\Http\Requests\StoreGrievanceRequest;
use Modules\Grievance\Http\Requests\UpdateGrievanceRequest;
use Modules\Grievance\Http\Resources\GrievanceResource;
use Modules\Grievance\Models\Grievance;
use Modules\Grievance\Models\GrievanceCategory;
use Modules\Grievance\Models\GrievanceChannel;
use Modules\Grievance\Models\InboundSms;
use Modules\Grievance\Services\GrievanceRegistrationService;
use Modules\Grievance\Services\PendingGrievanceQueueService;
use Modules\Master\Models\District;
use Modules\Master\Models\Division;
use Modules\Master\Models\Project;
use Modules\Master\Models\ProjectType;
use Modules\Master\Models\Section;
use Modules\UserManagement\Models\Office;
use Modules\UserManagement\Models\Role;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class GrievanceController extends Controller
{
    public function __construct(protected GrievanceRegistrationService $service) {}

    public function index(Request $request): Response
    {
        $listType = $request->query('list');
        $user = $request->user();
        $isAdmin = $user->hasAnyRole(['Admin', 'IT Admin', 'Super Admin']);
        $canViewRegion = $user->can('grievances.view_region') && $user->division_id !== null;
        $isDirectorResolvedList = $listType === 'resolved' && $user->hasRole('Director');
        $isGrievanceManagerResolvedList = $listType === 'resolved' && $user->hasRole('Grievance Manager');
        $isProjectStaffResolvedList = $listType === 'resolved'
            && $user->hasAnyRole([
                'Project Supervisor',
                'Community Liaison Officer',
                'Environmental Control Officer',
            ])
            && $user->project_id !== null;
        $isAdminList = in_array($listType, ['pending', 'resolved', 'rejected'], true);

        if ($isAdminList
            && ! $isAdmin
            && ! $isDirectorResolvedList
            && ! $isGrievanceManagerResolvedList
            && ! $isProjectStaffResolvedList
            && ! $canViewRegion) {
            abort(403);
        }

        $filters = $request->only([
            'channel_id', 'status', 'category_id', 'district_id',
            'division_id', 'section_id', 'project_id', 'priority',
            'date_from', 'date_to', 'search',
        ]);
        if ($canViewRegion) {
            $filters['scope_division_id'] = $user->division_id;
        }
        $isPendingQueue = ! $isAdminList && ($request->boolean('pending') || $request->routeIs('grievances.pending'));

        if ($isPendingQueue) {
            $filters['workflow_actionable_by'] = $user;
        } else {
            $filters['terminal_assigned_to'] = ($isAdminList || $canViewRegion) ? null : $user->id;
        }
        $listTitle = 'Grievances';
        $resolvedProjectIds = Grievance::query()
            ->whereIn('status', ['resolved', 'closed'])
            ->whereNotNull('project_id')
            ->when(
                $listType === 'resolved' && $isDirectorResolvedList,
                fn ($query) => $query->whereHas(
                    'resolutions',
                    fn ($resolutions) => $resolutions
                        ->where('approved_by', $user->id)
                        ->whereNotNull('approved_at'),
                ),
            )
            ->when(
                $listType === 'resolved' && $isProjectStaffResolvedList,
                fn ($query) => $query->where('project_id', $user->project_id),
            )
            ->when($canViewRegion, fn ($query) => $query->where(function ($scope) use ($user) {
                $scope->where('division_id', $user->division_id)
                    ->orWhereHas('project', fn ($project) => $project->where('division_id', $user->division_id));
            }))
            ->select('project_id')
            ->distinct();

        if ($isAdminList) {
            if ($listType === 'pending') {
                $filters['exclude_statuses'] = ['resolved', 'closed'];
            } elseif ($listType === 'resolved') {
                $filters['status'] = $listType === 'resolved' ? ['resolved', 'closed'] : 'rejected';

                if ($isDirectorResolvedList) {
                    $filters['resolution_approved_by'] = $user->id;
                }
                if ($isProjectStaffResolvedList) {
                    $filters['project_id'] = $user->project_id;
                }
            } else {
                $filters['status'] = 'rejected';
            }
            $listTitle = ucfirst($listType).' Grievances';
        } elseif ($listType === 'forwarded') {
            if ($user->hasAnyRole(['Admin', 'IT Admin', 'Super Admin'])) {
                abort(403);
            }

            $filters['workflow_forwarded_by_user_id'] = $user->id;
            $listTitle = 'Forwarded Grievances';
        } elseif ($listType === 'resolved') {
            $filters['status'] = ['resolved', 'closed'];
            $listTitle = 'Resolved Grievances';
        } elseif ($isPendingQueue) {
            if (! app(PendingGrievanceQueueService::class)->visibleFor($user)) {
                abort(403);
            }
        }

        $paginator = $this->service->paginate($filters);
        $grievances = $paginator->getCollection()->load([
            'statusHistories',
            'currentWorkflowStep.approverUser',
            'assignedOfficer',
            'division',
            'section',
            'project.projectType',
            'sourceGrievance',
        ]);
        $this->attachWorkflowRecipients($grievances);

        return Inertia::render('Grievance::Grievances/Index', [
            'data' => GrievanceResource::collection($paginator->items()),
            'listType' => $listType,
            'listTitle' => $listTitle,
            'isPendingQueue' => $isPendingQueue,
            'canManageDelay' => $user->can('grievance_delay_notices.manage'),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'from' => $paginator->firstItem(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'to' => $paginator->lastItem(),
                'total' => $paginator->total(),
            ],
            'pendingSms' => InboundSms::where('status', 'pending')->latest()->limit(20)->get(),
            'categories' => GrievanceCategory::active()->get(['id', 'code', 'name_en']),
            'channels' => GrievanceChannel::active()->orderBy('name')->get(['id', 'code', 'name']),
            'districts' => District::query()
                ->when($canViewRegion, fn ($query) => $query->where('division_id', $user->division_id))
                ->orderBy('name')->get(['id', 'code', 'name', 'division_id']),
            'divisions' => Division::query()
                ->when($canViewRegion, fn ($query) => $query->whereKey($user->division_id))
                ->orderBy('name')->get(['id', 'code', 'name']),
            'projects' => Project::query()
                ->when($canViewRegion, fn ($query) => $query->where('division_id', $user->division_id))
                ->when($listType === 'resolved', fn ($query) => $query->whereIn('id', $resolvedProjectIds))
                ->when($isProjectStaffResolvedList, fn ($query) => $query->whereKey($user->project_id))
                ->orderBy('title')
                ->get(['id', 'title', 'district_id', 'division_id']),
            'sections' => Section::query()
                ->when($canViewRegion, fn ($query) => $query->where('division_id', $user->division_id))
                ->orderBy('name')->get(['id', 'code', 'name']),
            'officers' => User::query()
                ->whereHas('roles', fn ($query) => $query->whereIn('name', ['Helpdesk Officer', 'Investigator']))
                ->when($canViewRegion, fn ($query) => $query->where('division_id', $user->division_id))
                ->orderBy('first_name')
                ->get(['id', 'first_name', 'middle_name', 'last_name', 'section_id']),
            'filters' => $filters,
        ]);
    }

    /**
     * Attach the users notified for each current workflow step without querying
     * once per grievance row.
     *
     * @param  Collection<int, Grievance>  $grievances
     */
    private function attachWorkflowRecipients(Collection $grievances): void
    {
        $roleNames = $grievances
            ->map(fn (Grievance $grievance) => $grievance->currentWorkflowStep?->role_name)
            ->filter()
            ->unique()
            ->values();

        $usersByRole = $roleNames->isEmpty()
            ? collect()
            : User::query()
                ->with('roles:id,name')
                ->whereHas('roles', fn ($query) => $query->whereIn('name', $roleNames))
                ->get(['id', 'first_name', 'middle_name', 'last_name', 'division_id', 'section_id'])
                ->flatMap(fn (User $user) => $user->roles
                    ->whereIn('name', $roleNames)
                    ->map(fn ($role) => [$role->name, $user]))
                ->groupBy(fn (array $membership) => $membership[0])
                ->map(fn ($memberships) => $memberships->pluck(1)->values());

        foreach ($grievances as $grievance) {
            $step = $grievance->currentWorkflowStep;
            $recipients = collect();

            if ($step?->approverUser) {
                $recipients->push($step->approverUser);
            } elseif ($step?->action_type === 'review' && $step->role_name === 'Helpdesk Officer') {
                if ($grievance->assignedOfficer) {
                    $recipients->push($grievance->assignedOfficer);
                }
            } elseif (in_array($step?->action_type, ['prepare_resolution', 'investigation', 'acknowledge'], true)) {
                if ($grievance->assignedOfficer) {
                    $recipients->push($grievance->assignedOfficer);
                }
            } elseif ($step?->role_name) {
                $recipients = $usersByRole->get($step->role_name, collect())
                    ->filter(fn (User $user) => match ($step->action_type) {
                        'allocate_section' => $user->division_id === $grievance->division_id,
                        'assign_officer' => true,
                        default => true,
                    })
                    ->values();
            }

            $grievance->setAttribute(
                'workflow_pending_users',
                $recipients->map(fn (User $user) => ['id' => $user->id, 'name' => $user->name])->all(),
            );
        }
    }

    public function create(Request $request): Response
    {
        return Inertia::render('Grievance::Grievances/Form', [
            //        return Inertia::render('Grievance::Grievances/GrievanceForm', [
            'grievance' => null,
            'channels' => GrievanceChannel::active()->get(['id', 'code', 'name']),
            'categories' => GrievanceCategory::active()->get(['id', 'code', 'name_en', 'name_st']),
            'districts' => District::orderBy('name')->get(['id', 'code', 'name']),
            'divisions' => Division::orderBy('name')->get(['id', 'code', 'name']),
            'sections' => Section::orderBy('name')->get(['id', 'code', 'name']),
            'fromInboundSms' => InboundSms::whereKey($request->input('inbound_sms_id'))->first(),
        ]);
    }

    public function store(StoreGrievanceRequest $request, SimilarGrievanceFinder $finder): RedirectResponse|JsonResponse
    {
        $data = $request->validated();
        $matches = $finder->find($data, $request->boolean('ai_duplicate_check_consent'));

        if ($matches->isNotEmpty() && ! $request->boolean('similar_grievance_confirmed')) {
            return response()->json([
                'message' => 'A similar grievance may already have been lodged.',
                'confirmation_required' => true,
            ], 409);
        }

        $isAnonymous = (bool) ($data['is_anonymous'] ?? false);
        $contactName = $isAnonymous ? null : trim(implode(' ', array_filter([
            $data['complainant_title'] ?? null,
            $data['complainant_first_name'] ?? null,
            $data['complainant_surname'] ?? null,
        ])));
        $contactName = $contactName !== '' ? $contactName : ($isAnonymous ? null : ($data['complainant_name'] ?? null));

        if ($isAnonymous) {
            $data = array_merge($data, [
                'complainant_title' => null,
                'complainant_first_name' => null,
                'complainant_surname' => null,
                'complainant_address' => null,
                'complainant_postcode' => null,
                'complainant_mobile_phone' => null,
                'preferred_contact_method' => null,
                'complainant_phone' => null,
                'complainant_email' => null,
            ]);
        }

        $grievance = $this->service->submit(GrievanceIntakeData::fromStaffChannel(
            channelCode: GrievanceChannel::query()->findOrFail($data['channel_id'])->code,
            v: [
                ...$data,
                'possible_duplicate_ids' => $matches->pluck('id')->all() ?: null,
                'category_id' => $data['grievance_category_id'],
                'contact_name' => $contactName,
                'contact_phone' => $data['complainant_phone'] ?? null,
                'contact_email' => $data['complainant_email'] ?? null,
            ],
            registeredBy: $request->user()->id,
            attachments: $request->file('attachments', []),
        ));

        if (! empty($data['inbound_sms_id'])) {
            InboundSms::whereKey($data['inbound_sms_id'])->update([
                'status' => 'registered', 'grievance_id' => $grievance->id, 'registered_by' => $request->user()->id,
            ]);
        }

        return redirect()->route('grievances.index')->with('success', "Grievance received. Tracking number: {$grievance->tracking_no}. A formal reference will be assigned after screening.");
    }

    public function edit(Request $request, Grievance $grievance): Response|RedirectResponse
    {
        abort_if($request->user()->hasAnyRole(['Admin', 'IT Admin', 'Super Admin']), 403);
        $this->ensureRegionAccess($request, $grievance);

        return $this->renderReview($request, $grievance, false);
    }

    public function show(Request $request, Grievance $grievance): Response|RedirectResponse
    {
        $user = $request->user();
        $regionScoped = $user->can('grievances.view_region')
            && $user->division_id !== null
            && ((int) $grievance->division_id === (int) $user->division_id
                || $grievance->project()->where('division_id', $user->division_id)->exists());
        $isAdmin = $user->hasAnyRole(['Admin', 'IT Admin', 'Super Admin']);
        $isForwardedByUser = $grievance->workflowActions()
            ->where('actor_id', $user->id)
            ->exists();
        $canViewTerminal = in_array($grievance->status, ['resolved', 'closed'], true)
            || $isForwardedByUser;
        abort_unless($canViewTerminal || $regionScoped || $isAdmin, 404);

        $canView = $regionScoped
            || $isAdmin
            || $isForwardedByUser
            || ($user->hasRole('Grievance Manager') && $user->division_id === null && $canViewTerminal)
            || ($user->hasAnyRole([
                'Project Supervisor',
                'Community Liaison Officer',
                'Environmental Control Officer',
            ]) && $user->project_id !== null && $user->project_id === $grievance->project_id)
            || ($user->hasRole('Director')
                && $grievance->resolutions()->where('approved_by', $user->id)->whereNotNull('approved_at')->exists());

        abort_unless($canView, 403);

        return $this->renderReview($request, $grievance, true);
    }

    private function renderReview(Request $request, Grievance $grievance, bool $readOnly): Response|RedirectResponse
    {
        if (! Schema::hasTable('grievance_workflow_actions')
            || ! Schema::hasTable('grievance_workflow_documents')
            || ! Schema::hasTable('grievance_case_managements')) {
            return redirect()->route('grievances.index')
                ->with('error', 'Grievance workflow database migrations are pending. Run php artisan migrate before opening this grievance.');
        }

        $notificationIds = $request->user()->unreadNotifications()
            ->get(['id', 'data'])
            ->filter(fn ($notification): bool => (string) ($notification->data['grievance_id'] ?? '')
                === (string) $grievance->getKey())
            ->modelKeys();

        if ($notificationIds !== []) {
            $request->user()->notifications()
                ->whereKey($notificationIds)
                ->update(['read_at' => now(), 'updated_at' => now()]);
        }

        $grievance->load([
            'category',
            'channel',
            'district',
            'division',
            'section',
            'assignedOfficer',
            'media',
            'statusHistories',
            'currentWorkflowStep',
            'caseManagement',
            'workflowActions.fromStep',
            'workflowActions.toStep',
            'workflowActions.actor',
            'workflowActions.documents',
            'resolutions' => fn ($query) => $query->latest('id')->limit(1),
            'project.projectType',
        ]);

        $workflowActions = $grievance->workflowActions;
        $recipientIds = $workflowActions
            ->map(fn ($action) => $action->data['officer_id'] ?? null)
            ->filter()
            ->unique()
            ->values();
        $recipientUsers = User::query()
            ->with('roles:id,name')
            ->whereIn('id', $recipientIds)
            ->get()
            ->keyBy('id');
        $assignedProjectIds = $workflowActions
            ->map(fn ($action) => $action->data['project_id'] ?? null)
            ->filter()
            ->unique()
            ->values();
        $assignedProjects = Project::query()
            ->whereIn('id', $assignedProjectIds)
            ->pluck('title', 'id');

        return Inertia::render('Grievance::Grievances/Form', [
            //        return Inertia::render('Grievance::Grievances/GrievanceForm', [
            'grievance' => new GrievanceResource($grievance),
            'categories' => GrievanceCategory::active()->get(['id', 'code', 'name_en']),
            'channels' => GrievanceChannel::active()->get(['id', 'code', 'name']),
            'districts' => District::orderBy('name')->get(['id', 'code', 'name']),
            'divisions' => Division::orderBy('name')->get(['id', 'code', 'name']),
            'sections' => Section::query()
                ->when($grievance->division_id, fn ($query) => $query->where('division_id', $grievance->division_id))
                ->orderBy('name')
                ->get(['id', 'code', 'name', 'division_id']),
            'projectTypes' => ProjectType::query()
                ->where('is_active', true)
                ->orderBy('sort_order')
                ->get(['id', 'code', 'name', 'category', 'assigned_role', 'office']),
            'roleOptions' => Role::query()
                ->orderBy('name')
                ->get(['id', 'name', 'code']),
            'projects' => Project::query()
                ->with([
                    'district:id,name,division_id',
                    'division:id,name',
                    'projectType:id,code,name,category,assigned_role,office',
                ])
                ->orderBy('title')
                ->get(['id', 'code', 'title', 'project_type_id', 'district_id', 'division_id', 'status'])
                ->map(fn (Project $project): array => [
                    'id' => $project->id,
                    'code' => $project->code,
                    'title' => $project->title,
                    'status' => $project->status,
                    'project_type_id' => $project->project_type_id,
                    'project_type' => $project->projectType,
                    'district_id' => $project->district_id,
                    'district_name' => $project->district?->name,
                    'division_id' => $project->division_id,
                    'division_name' => $project->division?->name,
                ])->values(),
            'officers' => User::query()
                ->with(['roles:id,name,code', 'office:id,name'])
                ->whereHas('roles', fn ($query) => $query->when(
                    $grievance->currentWorkflowStep?->action_type === 'screen_allocate',
                    fn ($roles) => $roles->where('name', 'Investigator'),
                    fn ($roles) => $roles->when(
                        $grievance->currentWorkflowStep?->action_type !== 'assign_officer',
                        fn ($roles) => $roles->whereIn('name', [
                            'Helpdesk Officer',
                            'Investigator',
                            'Community Liaison Officer',
                            'Environmental Control Officer',
                            'Project Supervisor',
                            'Regional Manager',
                            'Grievance Manager',
                        ]),
                    ),
                ))
                ->where('status', true)
                ->when(
                    $grievance->currentWorkflowStep?->action_type === 'screen_allocate' && $grievance->division_id,
                    fn ($query) => $query->where(fn ($officers) => $officers
                        ->where('division_id', $grievance->division_id)
                        ->orWhereNull('division_id')),
                )
                ->when(
                    ! in_array($grievance->currentWorkflowStep?->action_type, ['screen_allocate', 'assign_officer'], true) && $grievance->section_id,
                    fn ($query) => $query->where(fn ($officers) => $officers
                        ->where('section_id', $grievance->section_id)
                        ->orWhereNull('section_id')),
                )
                ->whereNotNull('project_id')
                ->orderBy('first_name')->get(['id', 'first_name', 'middle_name', 'last_name', 'district_id', 'division_id', 'section_id', 'office_id', 'project_id'])
                ->map(fn (User $officer): array => [
                    'id' => $officer->id,
                    'name' => $officer->name,
                    'district_id' => $officer->district_id,
                    'division_id' => $officer->division_id,
                    'section_id' => $officer->section_id,
                    'office_id' => $officer->office_id,
                    'project_id' => $officer->project_id,
                    'office_name' => $officer->office?->name,
                    'roles' => $officer->roles->pluck('name')->values(),
                    'role_codes' => $officer->roles->pluck('code')->values(),
                ])->values(),
            'offices' => Office::query()->orderBy('name')->get(['id', 'name', 'code']),
            'workflowStep' => $grievance->currentWorkflowStep,
            'workflowActions' => $workflowActions->map(function ($action) use ($recipientUsers, $assignedProjects): array {
                $documents = $action->documents->map(fn ($document): array => [
                    'id' => $document->id,
                    'document_type' => $document->document_type,
                    'original_name' => $document->original_name,
                    'mime_type' => $document->mime_type,
                    'download_url' => route('grievances.workflow-documents.download', $document),
                ])->values();
                $data = $action->data ?? [];
                $recipient = isset($data['officer_id'])
                    ? $recipientUsers->get((int) $data['officer_id'])
                    : null;

                if (is_array($data['investigation_activities'] ?? null)) {
                    $data['investigation_activities'] = array_map(function (array $activity) use ($documents): array {
                        $indexes = $activity['document_indexes'] ?? [];
                        $activity['supporting_documents'] = collect($indexes)
                            ->map(fn ($index) => $documents->get((int) $index))
                            ->filter()
                            ->values()
                            ->all();

                        return $activity;
                    }, $data['investigation_activities']);
                }

                return [
                    'id' => $action->id,
                    'decision' => $action->decision,
                    'reason' => $action->reason,
                    'data' => $data,
                    'from_step' => $action->fromStep?->name,
                    'from_step_number' => $action->fromStep?->step_number,
                    'to_step' => $action->toStep?->name,
                    'actor' => $action->actor?->name,
                    'actor_id' => $action->actor_id,
                    'handover' => $recipient ? [
                        'user' => $recipient->name,
                        'role' => $data['officer_role'] ?? $recipient->roles->pluck('name')->join(', '),
                        'project' => isset($data['project_id'])
                            ? $assignedProjects->get((int) $data['project_id'])
                            : null,
                    ] : null,
                    'created_at' => $action->created_at,
                    'documents' => $documents,
                ];
            })->values(),
            'resolutionDraft' => $grievance->resolutions->first(),
            'readOnly' => $readOnly,
        ]);
    }

    public function update(UpdateGrievanceRequest $request, Grievance $grievance): RedirectResponse
    {
        abort_if($request->user()->hasAnyRole(['Admin', 'IT Admin', 'Super Admin']), 403);

        $data = $request->safe()->except(['attachments', 'remove_attachment_ids']);
        $this->ensureRegionAccess($request, $grievance);
        if (array_key_exists('remarks', $data)) {
            $data['closed_reason'] = $data['remarks'];
            unset($data['remarks']);
        }

        $this->service->update(
            $grievance,
            $data,
            $request->file('attachments', []),
            $request->input('remove_attachment_ids', []),
        );

        return redirect()->route('grievances.index')->with('success', 'Grievance updated.');
    }

    public function destroy(Request $request, Grievance $grievance): RedirectResponse
    {
        abort_unless($this->canDelete($request, $grievance), 403);

        $grievance->delete();

        return back()->with('success', 'Grievance deleted.');
    }

    public function bulkDestroy(BulkDeleteGrievanceRequest $request): RedirectResponse
    {
        $count = $this->service->bulkDelete($request->validated('ids'));

        return back()->with('success', "{$count} grievance(s) deleted.");
    }

    private function canDelete(Request $request, Grievance $grievance): bool
    {
        $user = $request->user();

        return $user !== null
            && $user->can('grievances.delete')
            && $user->hasAnyRole(['Admin', 'IT Admin', 'Super Admin']);
    }

    private function ensureRegionAccess(Request $request, Grievance $grievance): void
    {
        $user = $request->user();
        if (! $user?->can('grievances.view_region') || $user->division_id === null) {
            return;
        }

        $sameRegion = (int) $grievance->division_id === (int) $user->division_id
            || $grievance->project()->where('division_id', $user->division_id)->exists();

        abort_unless($sameRegion, 403);
    }

    public function export(Request $request): BinaryFileResponse
    {
        $filters = $request->only(['channel', 'status', 'category_id', 'district_id', 'date_from', 'date_to', 'search']);
        $user = $request->user();
        if ($user?->can('grievances.view_region') && $user->division_id !== null) {
            $filters['scope_division_id'] = $user->division_id;
        }

        return Excel::download(new GrievancesExport($this->service->exportQuery($filters)), 'grievances-'.now()->format('Ymd_His').'.xlsx');
    }
}
