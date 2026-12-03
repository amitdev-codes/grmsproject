<?php

namespace Modules\Grievance\Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Modules\Grievance\Enums\GrievanceStatus;
use Modules\Grievance\Models\Grievance;
use Modules\Grievance\Models\GrievanceCategory;
use Modules\Grievance\Models\GrievanceChannel;
use Modules\Grievance\Models\GrievanceWorkflowStep;
use Modules\Master\Models\District;
use Modules\Master\Models\Project;

class GrievanceDashboardSeeder extends Seeder
{
    /**
     * Seed ~50 grievances spread across projects, categories, districts,
     * channels and statuses so the dashboard charts have meaningful data.
     */
    public function run(): void
    {
        $categories = GrievanceCategory::query()->get();
        $channels = GrievanceChannel::query()->get();
        $districts = District::query()->get();
        $projects = Project::query()->get();

        if ($categories->isEmpty() || $channels->isEmpty()) {
            return;
        }

        $registeredBy = DB::table('users')->where('email', 'helpdesk@grms.com')->value('id')
            ?? DB::table('users')->value('id');
        $forwardedBy = DB::table('users')->where('email', 'communication.officer@grms.com')->value('id')
            ?? $registeredBy;

        // A realistic spread of statuses (kept in sync with GrievanceStatus).
        $statuses = [
            GrievanceStatus::Submitted->value,
            GrievanceStatus::Submitted->value,
            GrievanceStatus::Acknowledged->value,
            GrievanceStatus::AllocatedDivision->value,
            GrievanceStatus::AllocatedSection->value,
            GrievanceStatus::AssignedOfficer->value,
            GrievanceStatus::Assigned->value,
            GrievanceStatus::InProgress->value,
            GrievanceStatus::InProgress->value,
            GrievanceStatus::PendingApproval->value,
            GrievanceStatus::Escalated->value,
            GrievanceStatus::Resolved->value,
            GrievanceStatus::Resolved->value,
            GrievanceStatus::Closed->value,
            GrievanceStatus::Rejected->value,
        ];

        $complainants = [
            'Mamello Mokoena', 'Thabo Ndlovu', 'Lerato Phometsi', 'Khotso Molapo',
            'Nthabiseng Ranoeli', 'Tšepo Makhetha', 'Mpho Ntsonyi', 'Rethabile Qobo',
        ];

        $descriptions = [
            'Large pothole on the access road is damaging vehicles and causing traffic to swerve.',
            'No warning signage at an active roadworks site at night.',
            'Compensation for land acquired under the road-widening works has not been received.',
            'Drainage along the road is blocked, causing flooding after heavy rain.',
            'Contractor has not restored the road surface after completing the works.',
            'Street lighting near the pedestrian crossing is not working.',
            'A footbridge has loose railings and is unsafe for school children.',
            'Noise and dust from the construction site is affecting nearby homes.',
        ];

        $total = 50;

        for ($i = 1; $i <= $total; $i++) {
            $category = $categories->get(($i - 1) % $categories->count());
            $channel = $channels->get(($i - 1) % $channels->count());
            $district = $districts->isNotEmpty() ? $districts->get(($i - 1) % $districts->count()) : null;
            $project = $projects->isNotEmpty() ? $projects->get(($i - 1) % $projects->count()) : null;
            $status = $statuses[($i - 1) % count($statuses)];
            $isAnonymous = $i % 5 === 0;
            $isClosed = in_array($status, [
                GrievanceStatus::Resolved->value,
                GrievanceStatus::Closed->value,
            ], true);

            $createdAt = Carbon::now()->subMonths(($i - 1) % 12)->subDays(($i * 3) % 27);

            $grievance = Grievance::updateOrCreate(
                ['reference_no' => 'GRM-26-'.str_pad((string) $i, 4, '0', STR_PAD_LEFT)],
                [
                    'tracking_no' => 'TRK-DEMO-'.str_pad((string) $i, 4, '0', STR_PAD_LEFT),
                    'grievance_category_id' => $category->id,
                    'channel_id' => $channel->id,
                    'district_id' => $district?->id,
                    'project_id' => $project?->id,
                    'complainant_name' => $isAnonymous ? null : $complainants[$i % count($complainants)],
                    'complainant_phone' => $isAnonymous ? null : '+266'.str_pad((string) (50000000 + $i), 8, '0', STR_PAD_LEFT),
                    'is_anonymous' => $isAnonymous,
                    'description' => $descriptions[$i % count($descriptions)],
                    'location_description' => 'Near project site, '.$district?->name,
                    'status' => $status,
                    'priority' => ['low', 'normal', 'normal', 'high'][$i % 4],
                    'registered_by' => $registeredBy,
                    'formally_registered_at' => $createdAt,
                    'acknowledged_at' => $status !== GrievanceStatus::Submitted->value ? $createdAt->copy()->addDay() : null,
                    'sla_due_at' => $createdAt->copy()->addDays(7),
                    'closed_at' => $isClosed ? $createdAt->copy()->addDays(10) : null,
                    'closed_by' => $isClosed ? $registeredBy : null,
                    'closed_reason' => $isClosed ? 'Resolved and verified by the district office.' : null,
                    'created_at' => $createdAt,
                    'updated_at' => $createdAt,
                ]
            );

            if ($i === 4 && $forwardedBy) {
                $fromStep = GrievanceWorkflowStep::query()
                    ->where('workflow_key', 'default')
                    ->where('step_number', 1)
                    ->first();
                $toStep = GrievanceWorkflowStep::query()
                    ->where('workflow_key', 'default')
                    ->where('step_number', 2)
                    ->first();

                if ($fromStep && $toStep) {
                    $grievance->update(['current_workflow_step_id' => $toStep->id]);
                    $grievance->workflowActions()->updateOrCreate(
                        [
                            'actor_id' => $forwardedBy,
                            'decision' => 'approve',
                        ],
                        [
                            'from_step_id' => $fromStep->id,
                            'to_step_id' => $toStep->id,
                            'reason' => 'Seeded example forwarded for project review.',
                        ],
                    );
                }
            }
        }
    }
}