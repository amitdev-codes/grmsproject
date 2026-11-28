<?php

use App\Http\Middleware\HandleInertiaRequests;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Middleware\PermissionMiddleware;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->withoutMiddleware([
        HandleInertiaRequests::class,
        PermissionMiddleware::class,
    ]);
    $this->actingAs(User::factory()->create());

    $now = now();
    $divisionId = DB::table('divisions')->insertGetId([
        'ulid' => (string) Str::ulid(),
        'code' => 'RPT',
        'name' => 'Report Division',
        'created_at' => $now,
        'updated_at' => $now,
    ]);
    $categoryId = DB::table('grievance_categories')->insertGetId([
        'ulid' => (string) Str::ulid(),
        'code' => 'RPT',
        'name_en' => 'Report Category',
        'name_st' => 'Report Category',
        'slug' => 'report-category',
        'created_at' => $now,
        'updated_at' => $now,
    ]);
    $channelId = DB::table('grievance_channels')->insertGetId([
        'ulid' => (string) Str::ulid(),
        'code' => 'report-test',
        'name' => 'Report Test',
        'created_at' => $now,
        'updated_at' => $now,
    ]);

    foreach ([
        ['reference_no' => 'RPT-001', 'status' => 'submitted'],
        ['reference_no' => 'RPT-002', 'status' => 'resolved'],
    ] as $index => $case) {
        DB::table('grievances')->insert([
            'tracking_no' => 'TRK-REPORT-'.str_pad((string) $index, 6, '0', STR_PAD_LEFT),
            'ulid' => (string) Str::ulid(),
            'reference_no' => $case['reference_no'],
            'grievance_category_id' => $categoryId,
            'channel_id' => $channelId,
            'division_id' => $divisionId,
            'description' => 'Report test grievance',
            'status' => $case['status'],
            'created_at' => $now->copy()->subMonths($index),
            'updated_at' => $now,
        ]);
    }
});

it('shows summary totals and grouped reports', function () {
    $response = $this->get('/reports/summary', ['X-Inertia' => 'true']);

    $response->assertOk()
        ->assertJsonPath('component', 'Report::Reports/Summary')
        ->assertJsonPath('props.rows.0.group', now()->year)
        ->assertJsonPath('props.rows.0.total', 2)
        ->assertJsonPath('props.rows.0.pending', 1)
        ->assertJsonPath('props.rows.0.resolved', 1);

    $this->get('/reports/summary?group_by=category', ['X-Inertia' => 'true'])
        ->assertOk()
        ->assertJsonPath('props.rows.0.group', 'Report Category')
        ->assertJsonPath('props.rows.0.total', 2);
});

it('shows annex category totals and only finalized grievances in detailed report', function () {
    $approver = User::factory()->create([
        'first_name' => 'Report',
        'middle_name' => 'Review',
        'last_name' => 'Officer',
    ]);
    $resolvedGrievanceId = DB::table('grievances')
        ->where('reference_no', 'RPT-002')
        ->value('id');
    DB::table('resolutions')->insert([
        'ulid' => (string) Str::ulid(),
        'grievance_id' => $resolvedGrievanceId,
        'approved_by' => $approver->id,
        'resolution_text' => 'Approved report resolution',
        'approved_at' => now(),
        'created_at' => now(),
        'updated_at' => now(),
    ]);

    $this->get('/reports/annex', ['X-Inertia' => 'true'])
        ->assertOk()
        ->assertJsonPath('component', 'Report::Reports/Annex')
        ->assertJsonPath('props.byCategory.0.total', 2)
        ->assertJsonPath('props.byCategory.0.pending', 1)
        ->assertJsonPath('props.byCategory.0.resolved', 1);

    $this->get('/reports/detailed', ['X-Inertia' => 'true'])
        ->assertOk()
        ->assertJsonPath('component', 'Report::Reports/Detailed')
        ->assertJsonPath('props.grievances.total', 1)
        ->assertJsonPath('props.grievances.data.0.reference_no', 'RPT-002')
        ->assertJsonPath('props.grievances.data.0.approver', $approver->name);

    $this->get('/reports/detailed?status=resolved', ['X-Inertia' => 'true'])
        ->assertOk()
        ->assertJsonPath('props.grievances.total', 1);
});

it('lists closed grievances in investigation reports with their investigation details', function () {
    $investigator = User::factory()->create([
        'first_name' => 'Case',
        'middle_name' => null,
        'last_name' => 'Investigator',
    ]);
    $grievanceId = DB::table('grievances')->where('reference_no', 'RPT-002')->value('id');
    $stepId = DB::table('grievance_workflow_steps')->insertGetId([
        'workflow_key' => 'default',
        'step_number' => 2,
        'name' => 'Investigation',
        'action_type' => 'investigation',
        'role_name' => 'Investigator',
        'created_at' => now(),
        'updated_at' => now(),
    ]);
    $reportedAt = now()->subDay();
    DB::table('grievance_workflow_actions')->insert([
        'grievance_id' => $grievanceId,
        'from_step_id' => $stepId,
        'actor_id' => $investigator->id,
        'decision' => 'approve',
        'data' => json_encode([
            'investigation_activities' => [[
                'description' => 'Inspected the damaged road.',
                'findings' => 'The road surface was damaged.',
            ]],
        ]),
        'created_at' => $reportedAt,
        'updated_at' => $reportedAt,
    ]);

    $this->get('/investigation-reports', ['X-Inertia' => 'true'])
        ->assertOk()
        ->assertJsonPath('component', 'Report::InvestigationReports/Index')
        ->assertJsonPath('props.data.0.reference_no', 'RPT-002')
        ->assertJsonPath('props.data.0.investigating_officer_name', $investigator->name)
        ->assertJsonPath('props.data.0.report_date', $reportedAt->toDateString())
        ->assertJsonPath('props.data.0.finding', 'The road surface was damaged.')
        ->assertJsonPath('props.data.0.investigation_process', 'Inspected the damaged road.');
});

it('supports create, view, edit and delete for Appendix 6 investigation reports', function () {
    $user = auth()->user();
    foreach (['view', 'create', 'edit', 'delete'] as $action) {
        $user->givePermissionTo(Permission::findOrCreate("investigation_reports.{$action}", 'web'));
    }

    $grievanceId = DB::table('grievances')->where('reference_no', 'RPT-001')->value('id');
    $payload = [
        'grievance_id' => $grievanceId,
        'investigating_officer_name' => 'Investigator One',
        'report_date' => now()->toDateString(),
        'grievance_details' => '<p><strong>Summary</strong> of the complaint</p><script>alert(1)</script><ul><li>Road damage</li></ul>',
        'investigation_process' => 'Reviewed documents and interviewed the parties.',
        'review_details' => 'The evidence supports the complaint.',
        'finding' => 'upheld',
        'proposed_resolution' => 'Provide the requested remedy.',
    ];

    $this->post('/investigation-reports', $payload)
        ->assertRedirect();

    $reportId = DB::table('investigation_reports')->value('id');
    $this->assertDatabaseHas('investigation_reports', [
        'id' => $reportId,
        'reference_no' => 'RPT-001',
        'complainant_name' => null,
    ]);
    $this->get('/investigation-reports', ['X-Inertia' => 'true'])
        ->assertOk()
        ->assertJsonPath('props.data.0.reference_no', 'RPT-001');

    $this->get("/investigation-reports/{$reportId}", ['X-Inertia' => 'true'])
        ->assertOk()
        ->assertJsonPath('component', 'Report::InvestigationReports/Show')
        ->assertJsonPath('props.report.reference_no', 'RPT-001')
        ->assertJsonPath('props.report.grievance_details', '<p><strong>Summary</strong> of the complaint</p><ul><li>Road damage</li></ul>');

    $this->get("/investigation-reports/{$reportId}/edit", ['X-Inertia' => 'true'])
        ->assertOk()
        ->assertJsonPath('component', 'Report::InvestigationReports/Form')
        ->assertJsonPath('props.report.id', $reportId)
        ->assertJsonPath('props.grievances.0.reference_no', 'RPT-001');

    $payload['review_details'] = 'The review was updated with additional evidence.';
    $this->put("/investigation-reports/{$reportId}", $payload)
        ->assertRedirect();
    $this->assertDatabaseHas('investigation_reports', [
        'id' => $reportId,
        'review_details' => $payload['review_details'],
    ]);

    $this->delete("/investigation-reports/{$reportId}")
        ->assertRedirect('/investigation-reports');
    $this->assertSoftDeleted('investigation_reports', ['id' => $reportId]);
});
