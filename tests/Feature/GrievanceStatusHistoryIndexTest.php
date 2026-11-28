<?php

use App\Http\Middleware\HandleInertiaRequests;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Spatie\Permission\Middleware\PermissionMiddleware;

uses(RefreshDatabase::class);

it('lists grievance references and status stages with actor details and searchable history', function () {
    $this->withoutMiddleware([
        HandleInertiaRequests::class,
        PermissionMiddleware::class,
    ]);

    $actor = User::factory()->create([
        'first_name' => 'Status',
        'middle_name' => null,
        'last_name' => 'Officer',
    ]);
    $this->actingAs($actor);
    $now = now();
    $categoryId = DB::table('grievance_categories')->insertGetId([
        'ulid' => (string) Str::ulid(),
        'code' => 'HIST',
        'name_en' => 'History Test',
        'name_st' => 'History Test',
        'slug' => 'history-test',
        'created_at' => $now,
        'updated_at' => $now,
    ]);
    $channelId = DB::table('grievance_channels')->insertGetId([
        'ulid' => (string) Str::ulid(),
        'code' => 'history-test',
        'name' => 'History Test',
        'created_at' => $now,
        'updated_at' => $now,
    ]);
    $grievanceId = DB::table('grievances')->insertGetId([
        'tracking_no' => 'TRK-HISTORY-00001',
        'ulid' => (string) Str::ulid(),
        'reference_no' => 'GRM-HISTORY-000001',
        'grievance_category_id' => $categoryId,
        'channel_id' => $channelId,
        'description' => 'Status history test',
        'status' => 'in_progress',
        'created_at' => $now,
        'updated_at' => $now,
    ]);
    DB::table('grievance_status_histories')->insert([
        'ulid' => (string) Str::ulid(),
        'grievance_id' => $grievanceId,
        'from_status' => 'submitted',
        'to_status' => 'acknowledged',
        'actor_id' => $actor->id,
        'actor_role' => 'Administrator',
        'reason' => 'Grievance received.',
        'created_at' => $now->copy()->subHour(),
    ]);
    DB::table('grievance_status_histories')->insert([
        'ulid' => (string) Str::ulid(),
        'grievance_id' => $grievanceId,
        'from_status' => 'acknowledged',
        'to_status' => 'in_progress',
        'actor_id' => $actor->id,
        'actor_role' => 'Administrator',
        'reason' => 'Investigation has started.',
        'created_at' => $now,
    ]);

    $this->get('/grievance-status-histories?search=GRM-HISTORY', ['X-Inertia' => 'true'])
        ->assertOk()
        ->assertJsonPath('component', 'Grievance::GrievancesStatusHistory/Index')
        ->assertJsonPath('props.meta.total', 1)
        ->assertJsonPath('props.data.0.grievance.reference_no', 'GRM-HISTORY-000001')
        ->assertJsonPath('props.data.0.from_status', 'acknowledged')
        ->assertJsonPath('props.data.0.to_status', 'in_progress')
        ->assertJsonPath('props.data.0.actor_role', 'Administrator')
        ->assertJsonPath('props.data.0.reason', 'Investigation has started.')
        ->assertJsonPath('props.data.0.changed_by.name', 'Status Officer')
        ->assertJsonPath('props.data.0.grievance.status_histories.0.to_status', 'acknowledged')
        ->assertJsonPath('props.data.0.grievance.status_histories.1.to_status', 'in_progress')
        ->assertJsonPath('props.statusOptions.0.value', 'submitted');
});
