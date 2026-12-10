<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Modules\Grievance\Database\Seeders\GrievanceDatabaseSeeder;
use Modules\Grievance\Models\Grievance;
use Modules\Grievance\Models\GrievanceCategory;
use Modules\Grievance\Models\GrievanceChannel;
use Modules\Grievance\Models\GrievanceWorkflowStep;
use Modules\Master\Database\Seeders\DistrictSeeder;
use Modules\Master\Database\Seeders\DivisionSeeder;
use Modules\Master\Database\Seeders\ProjectSeeder;
use Modules\Master\Database\Seeders\ProjectTypeSeeder;
use Modules\Master\Models\Project;
use Modules\UserManagement\Database\Seeders\OfficeSeeder;
use Modules\UserManagement\Database\Seeders\PermissionSeeder;
use Modules\UserManagement\Database\Seeders\RoleSeeder;
use Modules\UserManagement\Database\Seeders\UserSeeder;
use Modules\UserManagement\Models\Office;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

it('routes category one projects through project supervisor, regional manager and final approval', function () {
    $this->seed([
        DivisionSeeder::class,
        DistrictSeeder::class,
        ProjectTypeSeeder::class,
        ProjectSeeder::class,
        OfficeSeeder::class,
        PermissionSeeder::class,
        RoleSeeder::class,
        UserSeeder::class,
        GrievanceDatabaseSeeder::class,
    ]);

    $assignPermission = Permission::query()->where('name', 'grievances.assign')->firstOrFail();
    $resolvePermission = Permission::query()->where('name', 'grievances.resolve')->firstOrFail();
    $closePermission = Permission::query()->where('name', 'grievances.close')->firstOrFail();
    $communicationRole = Role::query()->where('name', 'Communication Officer')->firstOrFail();
    $communicationRole->givePermissionTo($assignPermission);
    $communicationOfficer = User::factory()->create();
    $communicationOfficer->syncRoles([$communicationRole]);

    $project = Project::query()
        ->with('projectType')
        ->whereHas('projectType', fn ($query) => $query->where('category', 'category1'))
        ->firstOrFail();
    $consultantOfficeId = Office::query()->where('code', 'CONSULTANT')->value('id');
    $cloRole = Role::query()->where('code', 'CONTRACTOR_CLO')->firstOrFail();
    $representative = User::query()
        ->where('project_id', $project->id)
        ->where('office_id', $consultantOfficeId)
        ->whereHas('roles', fn ($query) => $query->whereKey($cloRole->id))
        ->firstOrFail();
    $supervisor = User::query()
        ->where('project_id', $project->id)
        ->whereHas('roles', fn ($query) => $query->where('code', 'PROJECT_SUPERVISOR'))
        ->firstOrFail();
    $regionalManager = User::query()
        ->where('project_id', $project->id)
        ->whereHas('roles', fn ($query) => $query->where('code', 'REGIONAL_MANAGER'))
        ->firstOrFail();
    $manager = User::query()
        ->whereHas('roles', fn ($query) => $query->where('name', 'Grievance Manager'))
        ->firstOrFail();
    $representative->givePermissionTo($resolvePermission);
    $supervisor->givePermissionTo($resolvePermission);
    $regionalManager->givePermissionTo($resolvePermission);
    $manager->givePermissionTo($closePermission);

    $steps = GrievanceWorkflowStep::query()
        ->where('workflow_key', 'default')
        ->whereIn('step_number', [1, 2, 3, 4, 5])
        ->get()
        ->keyBy('step_number');
    $grievance = Grievance::query()->create([
        'reference_no' => 'GRM-PROJECT-WORKFLOW-000001',
        'grievance_category_id' => GrievanceCategory::query()->value('id'),
        'channel_id' => GrievanceChannel::query()->value('id'),
        'district_id' => $project->district_id,
        'division_id' => $project->division_id,
        'description' => 'A project grievance requiring escalation.',
        'status' => 'submitted',
        'current_workflow_step_id' => $steps[1]->id,
        'registered_by' => $communicationOfficer->id,
    ]);
    $handoverData = [
        'decision' => 'approve',
        'project_id' => $project->id,
        'office_id' => $consultantOfficeId,
        'officer_role' => $cloRole->name,
        'officer_id' => $representative->id,
        'workflow_data' => [
            'priority' => 'medium',
            'acknowledgement_date' => now()->toDateString(),
            'proposed_timeframe' => 'standard',
            'proposed_resolution_due_date' => now()->addDays(30)->toDateString(),
            'sufficient_information' => '1',
        ],
    ];

    $this->actingAs($communicationOfficer)
        ->post(route('grievances.workflow-action', $grievance), [
            'decision' => 'record_finding',
            'reason' => 'Contacted the complainant for initial clarification.',
            'workflow_data' => [
                'finding_date' => now()->toDateString(),
                'finding' => 'The case is ready for project assignment.',
            ],
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    expect($grievance->fresh()->current_workflow_step_id)->toBe($steps[1]->id)
        ->and($grievance->fresh()->workflowActions()->latest('id')->value('decision'))->toBe('record_finding');

    $handoverWithoutPriority = $handoverData;
    unset($handoverWithoutPriority['workflow_data']['priority']);
    $this->actingAs($communicationOfficer)
        ->post(route('grievances.workflow-action', $grievance), $handoverWithoutPriority)
        ->assertRedirect()
        ->assertSessionHasErrors('workflow_data.priority');

    foreach ([
        'acknowledgement_date',
        'proposed_timeframe',
        'proposed_resolution_due_date',
        'sufficient_information',
    ] as $requiredAcknowledgementField) {
        $incompleteHandover = $handoverData;
        unset($incompleteHandover['workflow_data'][$requiredAcknowledgementField]);

        $this->actingAs($communicationOfficer)
            ->post(route('grievances.workflow-action', $grievance), $incompleteHandover)
            ->assertRedirect()
            ->assertSessionHasErrors("workflow_data.{$requiredAcknowledgementField}");
    }

    $futureAcknowledgement = $handoverData;
    $futureAcknowledgement['workflow_data']['acknowledgement_date'] = now()->addDay()->toDateString();
    $this->actingAs($communicationOfficer)
        ->post(route('grievances.workflow-action', $grievance), $futureAcknowledgement)
        ->assertRedirect()
        ->assertSessionHasErrors('workflow_data.acknowledgement_date');

    $pastDueDate = $handoverData;
    $pastDueDate['workflow_data']['proposed_resolution_due_date'] = now()->subDay()->toDateString();
    $this->actingAs($communicationOfficer)
        ->post(route('grievances.workflow-action', $grievance), $pastDueDate)
        ->assertRedirect()
        ->assertSessionHasErrors('workflow_data.proposed_resolution_due_date');

    $insufficientInformation = $handoverData;
    $insufficientInformation['workflow_data']['sufficient_information'] = '0';
    $this->actingAs($communicationOfficer)
        ->post(route('grievances.workflow-action', $grievance), $insufficientInformation)
        ->assertRedirect()
        ->assertSessionHasErrors([
            'workflow_data.additional_information_required',
            'workflow_data.additional_information_requested_at',
        ]);

    $this->actingAs($communicationOfficer)
        ->post(route('grievances.workflow-action', $grievance), $handoverData)
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    $handoverAction = $grievance->fresh()->workflowActions()->latest('id')->firstOrFail();

    expect($grievance->fresh()->project_id)->toBe($project->id)
        ->and($grievance->fresh()->current_workflow_step_id)->toBe($steps[2]->id)
        ->and($grievance->fresh()->assigned_officer_id)->toBe($representative->id)
        ->and($grievance->fresh()->priority)->toBe('medium')
        ->and($handoverAction->data['officer_id'])->toBe($representative->id)
        ->and($handoverAction->data['officer_role'])->toBe($cloRole->name)
        ->and($handoverAction->data['project_id'])->toBe($project->id);

    $resolvedAtLevelTwo = Grievance::query()->create([
        'reference_no' => 'GRM-PROJECT-RESOLVED-000001',
        'grievance_category_id' => GrievanceCategory::query()->value('id'),
        'channel_id' => GrievanceChannel::query()->value('id'),
        'district_id' => $project->district_id,
        'division_id' => $project->division_id,
        'project_id' => $project->id,
        'assigned_officer_id' => $representative->id,
        'description' => 'A grievance resolved at the project representative level.',
        'status' => 'in_progress',
        'current_workflow_step_id' => $steps[2]->id,
        'registered_by' => $communicationOfficer->id,
    ]);

    $this->actingAs($representative)
        ->post(route('grievances.workflow-action', $resolvedAtLevelTwo), [
            'decision' => 'approve',
            'resolution_html' => '<p>The required corrective work has been completed.</p>',
            'workflow_data' => ['investigation_outcome' => 'resolved'],
            'investigation_activities' => [[
                'description' => 'Confirmed the repair was completed.',
                'date' => now()->toDateString(),
                'persons_involved' => '',
                'findings' => '',
                'document_indexes' => [],
            ]],
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    expect($resolvedAtLevelTwo->fresh()->current_workflow_step_id)->toBe($steps[5]->id)
        ->and($resolvedAtLevelTwo->fresh()->assigned_officer_id)->toBeNull()
        ->and($resolvedAtLevelTwo->fresh()->resolutions()->exists())->toBeTrue();

    foreach (['category2' => 2, 'category3' => 3, 'category4' => 4] as $category => $targetStepNumber) {
        $otherProject = Project::query()
            ->with('projectType')
            ->whereHas('projectType', fn ($query) => $query->where('category', $category))
            ->firstOrFail();
        $mappedRole = Role::query()
            ->where('code', $otherProject->projectType->assigned_role[0])
            ->firstOrFail();
        $mappedOfficer = User::query()
            ->where('project_id', $otherProject->id)
            ->whereHas('roles', fn ($query) => $query->whereKey($mappedRole->id))
            ->firstOrFail();
        $otherGrievance = Grievance::query()->create([
            'reference_no' => "GRM-PROJECT-{$category}-000001",
            'grievance_category_id' => GrievanceCategory::query()->value('id'),
            'channel_id' => GrievanceChannel::query()->value('id'),
            'district_id' => $otherProject->district_id,
            'division_id' => $otherProject->division_id,
            'description' => "A {$category} project grievance.",
            'status' => 'submitted',
            'current_workflow_step_id' => $steps[1]->id,
            'registered_by' => $communicationOfficer->id,
        ]);
        $otherHandover = $handoverData;
        $otherHandover['project_id'] = $otherProject->id;
        $otherHandover['office_id'] = $mappedOfficer->office_id;
        $otherHandover['officer_role'] = $mappedRole->name;
        $otherHandover['officer_id'] = $mappedOfficer->id;
        $otherHandover['workflow_data']['priority'] = match ($category) {
            'category2' => 'low',
            'category3' => 'high',
            'category4' => 'sensitive',
        };

        $this->actingAs($communicationOfficer)
            ->post(route('grievances.workflow-action', $otherGrievance), $otherHandover)
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        expect($otherGrievance->fresh()->current_workflow_step_id)
            ->toBe($steps[$targetStepNumber]->id)
            ->and($otherGrievance->fresh()->priority)
            ->toBe($otherHandover['workflow_data']['priority']);
    }

    $activity = [
        'description' => 'Reviewed the project evidence.',
        'date' => now()->toDateString(),
        'persons_involved' => '',
        'findings' => '',
        'document_indexes' => [],
    ];

    $futureActivity = $activity;
    $futureActivity['date'] = now()->addDay()->toDateString();
    $this->actingAs($representative)
        ->post(route('grievances.workflow-action', $grievance), [
            'decision' => 'record_finding',
            'investigation_activities' => [$futureActivity],
        ])
        ->assertRedirect()
        ->assertSessionHasErrors('investigation_activities.0.date');

    $this->actingAs($representative)
        ->post(route('grievances.workflow-action', $grievance), [
            'decision' => 'record_finding',
            'investigation_activities' => [$activity],
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    expect($grievance->fresh()->current_workflow_step_id)->toBe($steps[2]->id)
        ->and($grievance->fresh()->workflowActions()->latest('id')->value('decision'))->toBe('record_finding');

    foreach ([[$representative, $supervisor, 2], [$supervisor, $regionalManager, 3]] as [$actor, $nextOfficer, $stepNumber]) {
        $this->actingAs($actor)
            ->post(route('grievances.workflow-action', $grievance), [
                'decision' => 'approve',
                'officer_id' => $nextOfficer->id,
                'office_id' => Office::query()->where('code', 'RD_OFFICE')->value('id'),
                'officer_role' => $nextOfficer->roles->first()->name,
                'workflow_data' => [
                    'investigation_outcome' => 'not_resolved',
                    'not_resolved_reason' => 'Further remedial action is required.',
                ],
                'investigation_activities' => [$activity],
            ])
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        expect($grievance->fresh()->current_workflow_step_id)->toBe($steps[$stepNumber + 1]->id)
            ->and($grievance->fresh()->assigned_officer_id)->toBe($nextOfficer->id);
    }

    $this->actingAs($regionalManager)
        ->post(route('grievances.workflow-action', $grievance), [
            'decision' => 'approve',
            'resolution_html' => '<p>Repair and restore the affected road section.</p>',
            'workflow_data' => ['investigation_outcome' => 'resolved'],
            'investigation_activities' => [$activity],
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    expect($grievance->fresh()->current_workflow_step_id)->toBe($steps[5]->id)
        ->and($grievance->fresh()->status)->toBe('pending_approval');

    $this->actingAs($manager)
        ->post(route('grievances.workflow-action', $grievance), ['decision' => 'approve'])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    expect($grievance->fresh()->status)->toBe('resolved')
        ->and($grievance->fresh()->current_workflow_step_id)->toBeNull()
        ->and($grievance->fresh()->resolutions()->whereNotNull('approved_at')->exists())->toBeTrue();

    $grievance->update(['is_anonymous' => true]);
    $this->getJson('/api/v1/grievances/track?'.http_build_query([
        'ref' => $grievance->reference_no,
    ]))
        ->assertOk()
        ->assertJsonStructure([
            'timeline' => [[
                'id',
                'kind',
                'status',
                'stage',
                'actor_role',
                'changed_at',
            ]],
        ])
        ->assertJsonFragment([
            'kind' => 'registered',
            'actor_role' => 'Communication Officer',
        ])
        ->assertJsonFragment([
            'kind' => 'acknowledged',
            'actor_role' => 'Communication Officer',
        ])
        ->assertJsonFragment([
            'kind' => 'in_progress',
            'actor_role' => $cloRole->name,
        ])
        ->assertJsonFragment([
            'kind' => 'in_progress',
            'actor_role' => $supervisor->roles->first()->name,
        ])
        ->assertJsonFragment([
            'kind' => 'in_progress',
            'actor_role' => $regionalManager->roles->first()->name,
        ])
        ->assertJsonFragment([
            'kind' => 'workflow',
            'stage' => $steps[5]->name,
            'actor_role' => 'Grievance Manager',
        ]);

    $resolvedAtLevelTwo->update(['status' => 'resolved']);
    $unrelatedProject = Project::query()->where('id', '!=', $project->id)->firstOrFail();
    Grievance::query()->create([
        'reference_no' => 'GRM-UNRELATED-RESOLVED-000001',
        'grievance_category_id' => GrievanceCategory::query()->value('id'),
        'channel_id' => GrievanceChannel::query()->value('id'),
        'project_id' => $unrelatedProject->id,
        'district_id' => $unrelatedProject->district_id,
        'division_id' => $unrelatedProject->division_id,
        'description' => 'A resolved grievance from a different project.',
        'status' => 'resolved',
        'registered_by' => $communicationOfficer->id,
    ]);

    $this->actingAs($manager)
        ->get(route('grievances.index', ['list' => 'resolved']))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->has('data', 3)
            ->where('projects', fn ($projects) => collect($projects)->pluck('id')->sort()->values()->all()
                === collect([$project->id, $unrelatedProject->id])->sort()->values()->all()));

    $this->actingAs($representative)
        ->get(route('grievances.index', ['list' => 'resolved']))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->has('data', 2)
            ->where('projects', fn ($projects) => collect($projects)->pluck('id')->all() === [$project->id]));

    $this->actingAs($manager)
        ->get(route('grievances.show', $grievance))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('readOnly', true)
            ->where('grievance.id', $grievance->id));

    $this->actingAs($representative)
        ->get(route('grievances.show', $grievance))
        ->assertOk();

    $unrelatedSupervisor = User::query()
        ->where('project_id', '!=', $project->id)
        ->whereHas('roles', fn ($query) => $query->where('name', 'Project Supervisor'))
        ->firstOrFail();
    $this->actingAs($unrelatedSupervisor)
        ->get(route('grievances.show', $grievance))
        ->assertForbidden();
});
