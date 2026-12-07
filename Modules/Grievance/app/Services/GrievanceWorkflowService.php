<?php

namespace Modules\Grievance\Services;

use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Modules\Grievance\Interface\GrievanceRepositoryInterface;
use Modules\Grievance\Models\Grievance;
use Modules\Grievance\Models\GrievanceWorkflowAction;
use Modules\Grievance\Models\GrievanceWorkflowStep;
use Modules\Grievance\Notifications\GrievanceAssigned;
use Modules\Grievance\Notifications\GrievanceWorkflowActionRequired;
use Modules\Master\Models\Project;
use Modules\Master\Models\Section;
use Modules\UserManagement\Models\Office;

class GrievanceWorkflowService
{
    public function __construct(
        private readonly GrievanceRepositoryInterface $grievances,
    ) {}

    /**
     * @param  array<string, mixed>  $data
     * @param  UploadedFile[]  $documents
     */
    public function act(
        Grievance $grievance,
        User $actor,
        array $data,
        array $documents = [],
        ?UploadedFile $acknowledgementDocument = null,
    ): GrievanceWorkflowAction {
        $storedPaths = [];

        try {
            return DB::transaction(function () use ($grievance, $actor, $data, $documents, $acknowledgementDocument, &$storedPaths): GrievanceWorkflowAction {
                $lockedGrievance = Grievance::query()
                    ->lockForUpdate()
                    ->with('currentWorkflowStep')
                    ->findOrFail($grievance->id);
                $step = $lockedGrievance->currentWorkflowStep;

                if (! $step || ! $step->is_active || $step->workflow_key !== 'default') {
                    throw ValidationException::withMessages(['workflow' => 'This grievance is not at an active workflow step.']);
                }

                $this->authorizeActor($step, $actor, $lockedGrievance);
                $fromStatus = $lockedGrievance->status;
                $fromStep = $step;
                $status = $fromStatus;
                $targetStep = null;
                $actionData = [];
                $autoAssignedHelpdeskId = null;
                $decision = $data['decision'];
                $reason = $data['reason'] ?? null;

                if ($decision === 'record_finding') {
                    // Any authorized level can add a dated note and evidence without
                    // handing the grievance off or changing its status.
                    $targetStep = $step;
                } elseif ($decision === 'acknowledge') {
                    if (! in_array($step->action_type, ['prepare_resolution', 'acknowledge'], true)
                        || $fromStatus !== 'assigned_officer') {
                        throw ValidationException::withMessages(['decision' => 'This grievance cannot be acknowledged at its current workflow step.']);
                    }

                    $status = 'in_progress';
                    $targetStep = $step->action_type === 'acknowledge'
                        ? $this->nextStep($step)
                        : $step;
                    if ($targetStep !== $step) {
                        $actionData['current_workflow_step_id'] = $targetStep->id;
                    }
                } elseif ($decision === 'reject') {
                    if ($step->rejection_action === 'reject') {
                        $status = 'rejected';
                        $actionData = [
                            'current_workflow_step_id' => null,
                            'closed_by' => $actor->id,
                            'closed_reason' => $reason,
                            'closed_at' => now(),
                        ];
                    } else {
                        $targetStep = GrievanceWorkflowStep::query()
                            ->where('workflow_key', 'default')
                            ->where('step_number', $step->rejection_target_step)
                            ->where('is_active', true)
                            ->first();

                        if (! $targetStep) {
                            throw ValidationException::withMessages(['workflow' => 'The configured return level is not active.']);
                        }

                        $status = $this->statusForStep($targetStep);
                        $actionData = [
                            'current_workflow_step_id' => $targetStep->id,
                            ...$this->resetForStep($targetStep),
                        ];
                    }
                } else {
                    [$targetStep, $status, $actionData] = $this->approve($lockedGrievance, $step, $actor, $data);

                    if (($step->action_type === 'screen_allocate'
                            || ($step->action_type === 'assign_officer' && $step->role_name === 'Communication Officer'))
                        && ! $lockedGrievance->reference_no) {
                        $actionData['reference_no'] = $this->grievances->nextReferenceNumber();
                        $actionData['formally_registered_at'] = now();
                        $actionData['formally_registered_by'] = $actor->id;
                    }
                }

                if ($targetStep?->action_type === 'review' && $targetStep->role_name === 'Helpdesk Officer') {
                    $helpdeskOfficer = app(HelpdeskOfficerAssignmentService::class)->assignFor(
                        $lockedGrievance,
                        $targetStep->approver_user_id,
                    );

                    if (! $helpdeskOfficer) {
                        throw ValidationException::withMessages([
                            'workflow' => 'No active Helpdesk Officer is available. Contact an administrator to configure Helpdesk Officer accounts.',
                        ]);
                    }

                    $actionData['assigned_officer_id'] = $helpdeskOfficer->id;
                    $autoAssignedHelpdeskId = $helpdeskOfficer->id;
                }

                if ($decision === 'reject') {
                    DB::table('grievance_assignments')->insert([
                        'grievance_id' => $lockedGrievance->id,
                        'action' => 'rejected',
                        'from_division_id' => $lockedGrievance->division_id,
                        'from_section_id' => $lockedGrievance->section_id,
                        'from_officer_id' => $lockedGrievance->assigned_officer_id,
                        'acted_by' => $actor->id,
                        'reason' => $reason,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                } elseif (! in_array($decision, ['acknowledge', 'record_finding'], true)) {
                    $this->recordAssignment($lockedGrievance, $step, $actor, $data);
                }

                if ($autoAssignedHelpdeskId !== null) {
                    DB::table('grievance_assignments')->insert([
                        'grievance_id' => $lockedGrievance->id,
                        'action' => $lockedGrievance->assigned_officer_id ? 'reassigned' : 'assigned',
                        'from_division_id' => $lockedGrievance->division_id,
                        'to_division_id' => $lockedGrievance->division_id,
                        'from_section_id' => $lockedGrievance->section_id,
                        'to_section_id' => $lockedGrievance->section_id,
                        'from_officer_id' => $lockedGrievance->assigned_officer_id,
                        'to_officer_id' => $autoAssignedHelpdeskId,
                        'acted_by' => $actor->id,
                        'reason' => 'Automatically assigned to an active Helpdesk Officer based on geographic scope and workload.',
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }

                $action = $lockedGrievance->workflowActions()->create([
                    'from_step_id' => $fromStep->id,
                    'to_step_id' => $targetStep?->id,
                    'actor_id' => $actor->id,
                    'decision' => $decision,
                    'reason' => $reason,
                    'data' => [
                        ...($data['workflow_data'] ?? []),
                        ...(isset($data['investigation_activities'])
                            ? ['investigation_activities' => $data['investigation_activities']]
                            : []),
                        ...(isset($data['office_id']) ? ['office_id' => $data['office_id']] : []),
                        ...(isset($data['officer_role']) ? ['officer_role' => $data['officer_role']] : []),
                        ...(isset($data['officer_id']) ? ['officer_id' => $data['officer_id']] : []),
                        ...(isset($data['project_id']) ? ['project_id' => $data['project_id']] : []),
                    ],
                ]);

                $documentsToStore = array_map(
                    fn (UploadedFile $document): array => ['file' => $document, 'type' => 'supporting'],
                    $documents,
                );
                if ($acknowledgementDocument) {
                    $documentsToStore[] = ['file' => $acknowledgementDocument, 'type' => 'signed_appendix_three'];
                }

                foreach ($documentsToStore as $item) {
                    $document = $item['file'];
                    $path = $document->storeAs(
                        "grievance-workflow-documents/{$lockedGrievance->id}",
                        Str::uuid().'.'.$document->getClientOriginalExtension(),
                        'local',
                    );

                    if (! $path) {
                        throw new \RuntimeException('Unable to store a workflow document.');
                    }

                    $storedPaths[] = $path;
                    $action->documents()->create([
                        'document_type' => $item['type'],
                        'uploaded_by' => $actor->id,
                        'disk' => 'local',
                        'path' => $path,
                        'original_name' => $document->getClientOriginalName(),
                        'mime_type' => $document->getMimeType() ?: 'application/octet-stream',
                        'size' => $document->getSize(),
                    ]);
                }

                $actionData['status'] = $status;
                $lockedGrievance->update($actionData);
                $this->recordCaseManagement($lockedGrievance, $step, $actor, $data, $decision, $actionData);

                if ($status !== $fromStatus) {
                    $this->grievances->recordStatus(
                        $lockedGrievance,
                        $fromStatus,
                        $status,
                        $actor->id,
                        $actor->getRoleNames()->first(),
                        $reason,
                    );
                }

                $this->notifyNextApprover($lockedGrievance, $targetStep);

                return $action->load(['fromStep', 'toStep', 'actor', 'documents']);
            });
        } catch (\Throwable $exception) {
            foreach ($storedPaths as $path) {
                Storage::disk('local')->delete($path);
            }

            throw $exception;
        }
    }

    public function startInvestigation(Grievance $grievance, User $actor, ?string $remarks = null): Grievance
    {
        return DB::transaction(function () use ($grievance, $actor, $remarks): Grievance {
            $lockedGrievance = Grievance::query()
                ->lockForUpdate()
                ->with('currentWorkflowStep')
                ->findOrFail($grievance->id);
            $step = $lockedGrievance->currentWorkflowStep;

            if (! $step || $step->action_type !== 'prepare_resolution' || $lockedGrievance->status !== 'assigned_officer') {
                throw ValidationException::withMessages(['workflow' => 'The investigation can only start when assigned to the investigation step.']);
            }

            $this->authorizeActor($step, $actor, $lockedGrievance);
            $lockedGrievance->update(['status' => 'in_progress']);
            $this->grievances->recordStatus(
                $lockedGrievance,
                'assigned_officer',
                'in_progress',
                $actor->id,
                $actor->getRoleNames()->first(),
                $remarks,
            );
            $lockedGrievance->workflowActions()->create([
                'from_step_id' => $step->id,
                'to_step_id' => $step->id,
                'actor_id' => $actor->id,
                'decision' => 'start_investigation',
                'reason' => $remarks,
            ]);

            return $lockedGrievance->refresh();
        });
    }

    private function approve(Grievance $grievance, GrievanceWorkflowStep $step, User $actor, array $data): array
    {
        $actionData = [];
        $rejectedClosure = false;
        $workflowData = $data['workflow_data'] ?? [];

        switch ($step->action_type) {
            case 'allocate_division':
                $divisionId = (int) $data['division_id'];
                $actionData['division_id'] = $divisionId;
                if ($grievance->division_id !== $divisionId) {
                    $actionData['section_id'] = null;
                    $actionData['assigned_officer_id'] = null;
                }
                break;
            case 'allocate_section':
                $section = Section::query()->findOrFail((int) $data['section_id']);
                if ($grievance->division_id && $section->division_id !== $grievance->division_id) {
                    throw ValidationException::withMessages(['section_id' => 'Select a section within the grievance division.']);
                }
                $actionData['section_id'] = $section->id;
                $actionData['assigned_officer_id'] = null;
                break;
            case 'assign_officer':
            case 'screen_allocate':
                if ($step->action_type === 'screen_allocate') {
                    $section = Section::query()->findOrFail((int) $data['section_id']);
                    if ($section->division_id !== (int) $data['division_id']) {
                        throw ValidationException::withMessages(['section_id' => 'Select a section within the allocated division.']);
                    }
                    if ($actor->division_id && $actor->division_id !== (int) $data['division_id']) {
                        throw ValidationException::withMessages(['division_id' => 'Select a division within your assigned remit.']);
                    }

                    $actionData['division_id'] = (int) $data['division_id'];
                    $actionData['section_id'] = $section->id;

                    $workflowData = $data['workflow_data'] ?? [];
                    if (isset($workflowData['severity'])) {
                        $actionData['priority'] = $workflowData['severity'] === 'medium'
                            ? 'normal'
                            : $workflowData['severity'];
                    }
                    if (isset($workflowData['repeat_case'])) {
                        $actionData['is_previously_lodged'] = (bool) $workflowData['repeat_case'];
                    }
                }

                $workflowData = $data['workflow_data'] ?? [];
                $officer = User::query()->whereKey((int) $data['officer_id'])->firstOrFail();
                $project = null;
                if ($step->action_type === 'assign_officer'
                    && $step->role_name === 'Communication Officer') {
                    $project = Project::query()
                        ->with('projectType')
                        ->findOrFail((int) $data['project_id']);
                    $this->validateProjectOfficer(
                        $project,
                        $officer,
                        (string) $data['officer_role'],
                        (int) $data['office_id'],
                        true,
                    );
                    $actionData['project_id'] = $project->id;
                    $actionData['priority'] = $workflowData['priority'];
                }
                $selectedOffice = $step->action_type === 'assign_officer'
                    ? Office::query()->find((int) $data['office_id'])
                    : null;
                $invalidConsultantAssignment = $step->action_type === 'assign_officer'
                    && ((int) $officer->office_id !== (int) $data['office_id']
                        || ! $officer->hasRole($data['officer_role'])
                        || ($step->role_name === 'Communication Officer'
                            && $selectedOffice?->code !== $project->projectType?->office));
                if (! $officer->status
                    || ($step->action_type === 'screen_allocate'
                        ? ! $officer->hasRole('Investigator')
                        : (! in_array($step->action_type, ['assign_officer', 'investigation'], true)
                            && ! $officer->hasAnyRole(['Helpdesk Officer', 'Investigator'])))
                    || $invalidConsultantAssignment
                    || ($step->action_type === 'screen_allocate'
                        && $officer->division_id !== null
                        && $officer->division_id !== (int) $data['division_id'])
                    || ($step->action_type === 'screen_allocate'
                        && $officer->section_id !== null
                        && $officer->section_id !== (int) $data['section_id'])) {
                    throw ValidationException::withMessages(['officer_id' => 'Select an active Investigator assigned to this division and section or not yet assigned to a section.']);
                }
                $actionData['assigned_officer_id'] = $officer->id;
                break;
            case 'prepare_resolution':
            case 'investigation':
                if (! in_array($grievance->status, ['in_progress', 'escalated'], true)) {
                    throw ValidationException::withMessages(['workflow' => 'Start the investigation before submitting a resolution draft.']);
                }
                if ($step->action_type === 'investigation') {
                    $investigationOutcome = $workflowData['investigation_outcome'] ?? null;
                    if ($investigationOutcome === 'resolved') {
                        $this->saveResolutionDraft(
                            $grievance,
                            $actor,
                            $data['resolution_html'],
                            'report',
                        );
                    }

                    if ($step->step_number < 4 && $investigationOutcome !== 'resolved') {
                        $nextRole = $step->step_number === 2
                            ? 'Project Supervisor'
                            : 'Regional Manager';
                        $officer = User::query()->findOrFail((int) $data['officer_id']);
                        $project = Project::query()
                            ->with('projectType')
                            ->findOrFail((int) $grievance->project_id);
                        $this->validateProjectOfficer(
                            $project,
                            $officer,
                            $nextRole,
                            (int) Office::query()->where('code', 'RD_OFFICE')->value('id'),
                            false,
                        );
                        $actionData['assigned_officer_id'] = $officer->id;
                    } elseif ($step->step_number >= 4 && $investigationOutcome !== 'resolved') {
                        $this->saveResolutionDraft(
                            $grievance,
                            $actor,
                            $data['resolution_html'],
                            'report',
                        );
                    }
                } else {
                    $this->saveResolutionDraft($grievance, $actor, $data['resolution_html'], $data['document_type'] ?? 'report');
                }
                break;
            case 'decision_approval':
                $resolution = $grievance->resolutions()
                    ->whereNull('approved_at')
                    ->latest('id')
                    ->first();

                if (! $resolution) {
                    throw ValidationException::withMessages(['workflow' => 'A resolution draft must be submitted before the decision is approved.']);
                }

                $resolution->update([
                    'approved_by' => $actor->id,
                    'approved_at' => now(),
                ]);
                break;
            case 'closure':
                $workflowData = $data['workflow_data'] ?? [];
                $actionData['satisfaction_rating'] = $workflowData['satisfaction_rating'] ?? null;
                $actionData['closed_reason'] = $data['reason'] ?? null;
                $rejectedClosure = ! (bool) ($workflowData['acceptance'] ?? true)
                    || (array_key_exists('complainant_satisfied', $workflowData)
                        && ! (bool) $workflowData['complainant_satisfied']);
                break;
            case 'escalation':
                break;
            case 'monitoring':
                $actionData += [
                    'current_workflow_step_id' => null,
                    'closed_by' => $actor->id,
                    'closed_reason' => $data['reason'] ?? null,
                    'closed_at' => now(),
                ];

                return [null, 'closed', $actionData];
            case 'informal_resolution':
                if ($step->approval_target_step) {
                    $actionData['closed_by'] = $actor->id;
                    $actionData['closed_reason'] = $data['reason'] ?? null;
                }
                break;
            case 'final_approval':
                if (! $step->is_final_approval || $step->approval_action !== 'resolve') {
                    throw ValidationException::withMessages(['workflow' => 'The configured level is not a final approval step.']);
                }

                $resolution = $grievance->resolutions()
                    ->whereNull('approved_at')
                    ->latest('id')
                    ->first();

                if (! $resolution) {
                    throw ValidationException::withMessages(['workflow' => 'A resolution draft must be submitted before final approval.']);
                }

                $resolution->update([
                    'approved_by' => $actor->id,
                    'approved_at' => now(),
                ]);
                $actionData += [
                    'current_workflow_step_id' => null,
                    'closed_by' => $actor->id,
                    'closed_at' => now(),
                ];

                return [null, 'resolved', $actionData];
            case 'review':
                break;
            default:
                throw ValidationException::withMessages(['workflow' => 'The configured workflow action is not supported.']);
        }

        $isProjectHandover = ($step->action_type === 'investigation'
                && ($workflowData['investigation_outcome'] ?? null) !== 'resolved')
            || ($step->action_type === 'assign_officer'
                && $step->role_name === 'Communication Officer');
        $outcomeRequiresRouting = $isProjectHandover;

        if ($step->approval_action === 'resolve'
            && $step->action_type !== 'final_approval'
            && $step->action_type !== 'investigation'
            && ! $outcomeRequiresRouting) {
            $actionData += [
                'current_workflow_step_id' => null,
                'closed_by' => $actor->id,
                'closed_reason' => $data['reason'] ?? null,
                'closed_at' => now(),
            ];

            return [null, 'resolved', $actionData];
        }

        $investigationOutcome = $isProjectHandover
            ? null
            : ($step->action_type === 'investigation'
                ? ($data['workflow_data']['investigation_outcome'] ?? null)
                : null);
        $registrationOutcome = $step->action_type === 'assign_officer'
            ? ($step->role_name === 'Communication Officer'
                ? 'not_resolved'
                : ($data['workflow_data']['registration_outcome'] ?? null))
            : null;
        $routeToLastStep = $investigationOutcome === 'resolved'
            || ($step->action_type === 'assign_officer'
                && $step->role_name === 'Communication Officer'
                && $registrationOutcome === 'resolved');
        $nextStep = $isProjectHandover
            ? $this->nextProjectWorkflowStep($grievance, $step, $data)
            : ($routeToLastStep
                ? GrievanceWorkflowStep::query()
                    ->where('workflow_key', 'default')
                    ->where('is_active', true)
                    ->orderByDesc('step_number')
                    ->first()
                : $this->nextStep($step));

        if (! $nextStep) {
            throw ValidationException::withMessages(['workflow' => 'There is no active workflow level to receive this grievance.']);
        }

        $targetStep = $rejectedClosure
            ? $this->targetStep($step, (int) $step->rejection_target_step)
            : ($isProjectHandover || $investigationOutcome !== null || $registrationOutcome !== null
                ? $nextStep
                : ($step->approval_target_step
                ? $this->targetStep($step, $step->approval_target_step)
                : $nextStep));
        $actionData['current_workflow_step_id'] = $targetStep->id;
        if ($step->action_type === 'investigation' && $targetStep->action_type === 'final_approval') {
            $actionData['assigned_officer_id'] = null;
        }
        $status = match ($step->action_type) {
            'informal_resolution' => 'resolved',
            'closure' => $rejectedClosure
                ? ($targetStep->action_type === 'escalation' ? 'escalated' : 'in_progress')
                : 'resolved',
            'escalation' => 'escalated',
            'investigation' => $targetStep->action_type === 'final_approval'
                ? 'pending_approval'
                : 'escalated',
            'assign_officer' => $registrationOutcome === 'resolved' ? 'in_progress' : $this->statusForStep($targetStep),
            default => $this->statusForStep($targetStep),
        };

        return [$targetStep, $status, $actionData];
    }

    /**
     * Persist Appendix 4 fields independently of the configurable workflow's
     * action log, while keeping the submitted values on that log for audit.
     *
     * @param  array<string, mixed>  $data
     * @param  array<string, mixed>  $actionData
     */
    private function recordCaseManagement(
        Grievance $grievance,
        GrievanceWorkflowStep $step,
        User $actor,
        array $data,
        string $decision,
        array $actionData,
    ): void {
        $workflowData = $data['workflow_data'] ?? [];
        $values = [];

        switch ($step->action_type) {
            case 'informal_resolution':
                $values = [
                    'resolution_route' => $decision === 'approve' ? 'informal' : 'formal',
                    'informal_outcome' => $workflowData['informal_outcome'] ?? null,
                    'informal_resolution_satisfied' => $decision === 'approve',
                    'informal_recorded_at' => now()->toDateString(),
                ];
                break;
            case 'review':
                if ($step->role_name === 'Helpdesk Officer') {
                    $values = $this->onlyCaseManagementFields($workflowData, [
                        'complainant_acknowledged',
                        'signature_available',
                        'signature_unavailable_reason',
                        'complainant_signature_date',
                        'case_received_at',
                        'lodged_via',
                        'registered_on_register',
                        'registration_not_done_reason',
                        'grievance_type',
                        'nature_of_grievance',
                        'nature_other',
                        'relevant_manager',
                    ]);
                    if ($decision === 'approve') {
                        $values['resolution_route'] = 'formal';
                    }
                }
                break;
            case 'assign_officer':
                if ($step->role_name === 'Communication Officer') {
                    $values = $this->onlyCaseManagementFields($workflowData, [
                        'case_received_at', 'lodged_via', 'registered_on_register',
                        'registration_not_done_reason', 'grievance_type', 'nature_of_grievance',
                        'nature_other', 'relevant_manager', 'acknowledgement_date',
                        'proposed_timeframe', 'proposed_resolution_due_date',
                        'sufficient_information', 'additional_information_required',
                        'additional_information_requested_at',
                    ]);
                    if (isset($values['acknowledgement_date'])) {
                        $grievance->update(['acknowledged_at' => $values['acknowledgement_date']]);
                    }
                    if (isset($values['proposed_resolution_due_date'])) {
                        $grievance->update(['resolution_due_at' => $values['proposed_resolution_due_date']]);
                    }
                    if ($decision === 'approve') {
                        $values['resolution_route'] = 'formal';
                    }
                }
                break;
            case 'screen_allocate':
                $values = [
                    ...$this->onlyCaseManagementFields($workflowData, [
                        'is_appropriate_division_section',
                        'referred_to_appropriate_section',
                        'section_referral_date',
                        'section_referral_reason',
                        'allocation_notes',
                    ]),
                ];
                if ($decision === 'approve') {
                    $values += [
                        'responsible_manager_id' => $actor->id,
                        'allocated_investigator_id' => $actionData['assigned_officer_id'] ?? null,
                        'investigator_allocated_at' => now(),
                    ];
                }
                break;
            case 'acknowledge':
                $values = $this->onlyCaseManagementFields($workflowData, [
                    'acknowledgement_date',
                    'proposed_timeframe',
                    'proposed_resolution_due_date',
                    'sufficient_information',
                    'additional_information_required',
                    'additional_information_requested_at',
                ]);
                if (isset($values['acknowledgement_date'])) {
                    $grievance->update(['acknowledged_at' => $values['acknowledgement_date']]);
                }
                if (isset($values['proposed_resolution_due_date'])) {
                    $grievance->update(['resolution_due_at' => $values['proposed_resolution_due_date']]);
                }
                break;
            case 'investigation':
                $values = $this->onlyCaseManagementFields($workflowData, [
                    'investigation_stages',
                    'recommendations',
                    'recommendation_other',
                    'recommendation_description',
                ]);
                break;
            case 'decision_approval':
                $approved = $decision === 'approve';
                $values = [
                    'approval_status' => $workflowData['approval_status'] ?? $approved,
                    'approval_not_approved_reason' => $workflowData['approval_not_approved_reason'] ?? ($approved ? null : ($data['reason'] ?? null)),
                    'approval_decision' => $workflowData['approval_decision'] ?? null,
                    'approved_by' => $approved ? $actor->id : null,
                    'approved_at' => $approved ? now() : null,
                ];
                break;
            case 'closure':
                $values = $this->onlyCaseManagementFields($workflowData, [
                    'decision_communicated_at',
                    'complainant_satisfied',
                    'external_review_advised',
                ]);
                if (! (bool) ($workflowData['acceptance'] ?? true)) {
                    $values['complainant_satisfied'] = false;
                }
                break;
            case 'escalation':
                $values = $this->onlyCaseManagementFields($workflowData, [
                    'external_review_requested',
                    'referral_authority',
                    'referral_date',
                ]);
                break;
            case 'monitoring':
                $values = $this->onlyCaseManagementFields($workflowData, [
                    'register_updated',
                    'register_update_reason',
                    'register_notes',
                ]);
                break;
        }

        $values = array_filter($values, fn (mixed $value): bool => $value !== null && $value !== '');

        if ($values === []) {
            return;
        }

        $grievance->caseManagement()->updateOrCreate(
            ['grievance_id' => $grievance->id],
            [...$values, 'updated_by' => $actor->id],
        );
    }

    /**
     * @param  array<string, mixed>  $data
     * @param  list<string>  $fields
     * @return array<string, mixed>
     */
    private function onlyCaseManagementFields(array $data, array $fields): array
    {
        return array_intersect_key($data, array_flip($fields));
    }

    private function nextStep(GrievanceWorkflowStep $step): GrievanceWorkflowStep
    {
        $nextStep = GrievanceWorkflowStep::query()
            ->where('workflow_key', 'default')
            ->where('is_active', true)
            ->where('step_number', '>', $step->step_number)
            ->orderBy('step_number')
            ->first();

        if (! $nextStep) {
            throw ValidationException::withMessages(['workflow' => 'There is no active next workflow level.']);
        }

        return $nextStep;
    }

    /**
     * @param  array<string, mixed>  $data
     */
    private function nextProjectWorkflowStep(
        Grievance $grievance,
        GrievanceWorkflowStep $step,
        array $data,
    ): GrievanceWorkflowStep {
        if ($step->action_type === 'assign_officer') {
            $project = Project::query()
                ->with('projectType')
                ->findOrFail((int) $data['project_id']);
            // Project type categories are editable master data and are seeded
            // with display casing (for example, "Category1"). Normalize the
            // value before matching so casing and spacing do not block handover.
            $category = strtolower(preg_replace(
                '/[^a-z0-9]/i',
                '',
                trim((string) $project->projectType?->category),
            ) ?? '');

            $stepNumber = match ($category) {
                'category1', 'category2' => 2,
                'category3' => 3,
                'category4' => 4,
                default => null,
            };
        } else {
            $stepNumber = $step->step_number + 1;
        }

        if (! $stepNumber) {
            throw ValidationException::withMessages([
                'project_id' => 'The selected project does not have a supported workflow category.',
            ]);
        }

        return $this->targetStep($step, $stepNumber);
    }

    private function validateProjectOfficer(
        Project $project,
        User $officer,
        string $roleName,
        int $officeId,
        bool $requireProjectRole,
    ): void {
        $projectType = $project->projectType;
        $office = Office::query()->find($officeId);
        $roleCode = $officer->roles()->where('name', $roleName)->value('code');

        if (! $officer->status
            || ! $projectType
            || ! $office
            || ! $officer->hasRole($roleName)
            || $officer->project_id !== $project->id
            || $officer->district_id !== $project->district_id
            || $officer->division_id !== $project->division_id
            || $officer->office_id !== $office->id
            || $office->code !== ($requireProjectRole ? $projectType->office : 'RD_OFFICE')
            || ($requireProjectRole
                && ! in_array($roleCode, $projectType->assigned_role ?? [], true))) {
            throw ValidationException::withMessages([
                'officer_id' => 'Select an active user with the mapped role, project, office, region and district.',
            ]);
        }
    }

    private function targetStep(GrievanceWorkflowStep $step, int $stepNumber): GrievanceWorkflowStep
    {
        $targetStep = GrievanceWorkflowStep::query()
            ->where('workflow_key', 'default')
            ->where('step_number', $stepNumber)
            ->where('is_active', true)
            ->first();

        if (! $targetStep) {
            throw ValidationException::withMessages(['workflow' => 'The configured route target is not active.']);
        }

        return $targetStep;
    }

    private function saveResolutionDraft(Grievance $grievance, User $actor, string $html, string $documentType): void
    {
        $safeHtml = app(ResolutionDraftSanitizer::class)->sanitize($html);

        if (trim(strip_tags($safeHtml)) === '') {
            throw ValidationException::withMessages(['resolution_html' => 'Enter resolution details before submitting the draft.']);
        }

        $draft = $grievance->resolutions()->whereNull('approved_at')->latest('id')->first();
        $attributes = [
            'proposed_by' => $actor->id,
            'document_type' => $documentType,
            'resolution_text' => $safeHtml,
            'approved_by' => null,
            'approved_at' => null,
        ];

        if ($draft) {
            $draft->update($attributes);
        } else {
            $grievance->resolutions()->create($attributes);
        }
    }

    private function resetForStep(GrievanceWorkflowStep $step): array
    {
        return match ($step->action_type) {
            'allocate_division' => [
                'division_id' => null,
                'section_id' => null,
                'assigned_officer_id' => null,
            ],
            'allocate_section' => [
                'section_id' => null,
                'assigned_officer_id' => null,
            ],
            'assign_officer' => ['assigned_officer_id' => null],
            'screen_allocate' => [
                'division_id' => null,
                'section_id' => null,
                'assigned_officer_id' => null,
            ],
            default => [],
        };
    }

    private function recordAssignment(
        Grievance $grievance,
        GrievanceWorkflowStep $step,
        User $actor,
        array $data,
    ): void {
        if ($step->action_type === 'investigation'
            && ! isset($data['officer_id'])) {
            return;
        }

        $action = match ($step->action_type) {
            'allocate_division', 'allocate_section', 'screen_allocate' => 'allocated',
            'assign_officer', 'investigation' => $grievance->assigned_officer_id
                ? 'reassigned'
                : 'assigned',
            default => null,
        };

        if (! $action) {
            return;
        }

        DB::table('grievance_assignments')->insert([
            'grievance_id' => $grievance->id,
            'action' => $action,
            'from_division_id' => $grievance->division_id,
            'to_division_id' => $data['division_id'] ?? $grievance->division_id,
            'from_section_id' => $grievance->section_id,
            'to_section_id' => $data['section_id'] ?? $grievance->section_id,
            'from_officer_id' => $grievance->assigned_officer_id,
            'to_officer_id' => $data['officer_id'] ?? $grievance->assigned_officer_id,
            'acted_by' => $actor->id,
            'reason' => $data['reason'] ?? null,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    private function authorizeActor(GrievanceWorkflowStep $step, User $actor, Grievance $grievance): void
    {
        $isApprover = $step->approver_user_id
            ? $step->approver_user_id === $actor->id
            : (($step->role_name && $actor->hasRole($step->role_name))
                || (in_array($step->action_type, ['prepare_resolution', 'investigation', 'acknowledge'], true)
                    && $grievance->assigned_officer_id === $actor->id));

        $permission = $step->approval_action === 'resolve' ? 'grievances.close' : match ($step->action_type) {
            'allocate_division', 'allocate_section', 'screen_allocate' => 'grievances.allocate',
            'assign_officer' => 'grievances.assign',
            'prepare_resolution', 'investigation', 'final_approval', 'acknowledge', 'decision_approval' => 'grievances.resolve',
            'closure' => 'grievances.close',
            'escalation' => 'grievances.escalate',
            default => 'grievances.view',
        };

        if (! $isApprover
            || ! $actor->can($permission)
            || ($step->action_type === 'allocate_section'
                && $actor->division_id !== $grievance->division_id)
            || (($step->action_type === 'review' && $step->role_name === 'Helpdesk Officer'
                || in_array($step->action_type, ['prepare_resolution', 'investigation', 'acknowledge'], true))
                && $grievance->assigned_officer_id !== $actor->id)) {
            abort(403);
        }
    }

    private function notifyNextApprover(Grievance $grievance, ?GrievanceWorkflowStep $step): void
    {
        if (! $step) {
            return;
        }

        if ($step->action_type === 'review' && $step->role_name === 'Helpdesk Officer') {
            $approvers = User::query()->whereKey($grievance->assigned_officer_id)->get();
        } elseif (in_array($step->action_type, ['prepare_resolution', 'investigation', 'acknowledge'], true)) {
            $officers = User::query()->whereKey($grievance->assigned_officer_id)->get();

            Notification::send($officers, new GrievanceAssigned($grievance));

            return;
        } elseif ($step->approver_user_id) {
            $approvers = User::query()->whereKey($step->approver_user_id)->get();
        } else {
            $approverQuery = User::query()->whereHas('roles', fn ($query) => $query->where('name', $step->role_name));

            if ($step->action_type === 'allocate_section') {
                $approverQuery->where('division_id', $grievance->division_id);
            }

            $approvers = $approverQuery->get();
        }

        Notification::send($approvers, new GrievanceWorkflowActionRequired($grievance, $step));
    }

    private function statusForStep(GrievanceWorkflowStep $step): string
    {
        return match ($step->action_type) {
            'allocate_division', 'review', 'informal_resolution', 'screen_allocate' => 'submitted',
            'allocate_section' => 'allocated_division',
            'assign_officer' => 'allocated_section',
            'acknowledge' => 'assigned_officer',
            'prepare_resolution' => 'assigned_officer',
            'investigation' => 'in_progress',
            'final_approval', 'decision_approval' => 'pending_approval',
            'closure' => 'resolved',
            'escalation' => 'escalated',
            'monitoring' => 'resolved',
            default => 'submitted',
        };
    }
}
