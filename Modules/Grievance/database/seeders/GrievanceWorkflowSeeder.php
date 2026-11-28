<?php

namespace Modules\Grievance\Database\Seeders;

use Illuminate\Database\Seeder;
use Modules\Grievance\Models\GrievanceWorkflowStep;

class GrievanceWorkflowSeeder extends Seeder
{
    public function run(): void
    {
        $steps = [
            [
                'step_number' => 1,
                'name' => 'Registration and project assignment',
                'description' => 'The Communication Officer registers the grievance and assigns it to a project role based on category, region and district.',
                'action_type' => 'assign_officer',
                'role_name' => 'Communication Officer',
                'approval_action' => 'advance',
                'rejection_action' => 'reject',
            ],
            [
                'step_number' => 2,
                'name' => 'Project representative review',
                'description' => 'The assigned project representative records dated findings, activities, remarks and supporting evidence.',
                'action_type' => 'investigation',
                'role_name' => null,
                'approval_action' => 'advance',
                'rejection_action' => 'return_to_step',
                'rejection_target_step' => 1,
            ],
            [
                'step_number' => 3,
                'name' => 'Project Supervisor review',
                'description' => 'The Project Supervisor reviews the project representative findings and assigns the grievance to the Regional Manager when it remains unresolved.',
                'action_type' => 'investigation',
                'role_name' => null,
                'approval_action' => 'advance',
                'rejection_action' => 'return_to_step',
                'rejection_target_step' => 2,
            ],
            [
                'step_number' => 4,
                'name' => 'Regional Manager review',
                'description' => 'The Regional Manager records findings and submits a proposed resolution and action to the Grievance Manager.',
                'action_type' => 'investigation',
                'role_name' => null,
                'approval_action' => 'advance',
                'rejection_action' => 'return_to_step',
                'rejection_target_step' => 3,
            ],
            [
                'step_number' => 5,
                'name' => 'Grievance Manager final approval',
                'description' => 'The Grievance Manager reviews and approves the proposed resolution and action.',
                'action_type' => 'final_approval',
                'role_name' => 'Grievance Manager',
                'approval_action' => 'resolve',
                'rejection_action' => 'return_to_step',
                'rejection_target_step' => 4,
                'is_final_approval' => true,
            ],
        ];

        foreach ($steps as $step) {
            GrievanceWorkflowStep::query()->updateOrCreate(
                [
                    'workflow_key' => 'default',
                    'step_number' => $step['step_number'],
                ],
                [
                    ...$step,
                    'approver_user_id' => $step['approver_user_id'] ?? null,
                    'approval_target_step' => $step['approval_target_step'] ?? null,
                    'rejection_target_step' => $step['rejection_target_step'] ?? null,
                    'is_final_approval' => $step['is_final_approval'] ?? false,
                    'is_active' => true,
                ],
            );
        }

        GrievanceWorkflowStep::query()
            ->where('workflow_key', 'default')
            ->where('step_number', '>', 5)
            ->get()
            ->each(fn (GrievanceWorkflowStep $step) => $step->update([
                'step_number' => 100000 + $step->id,
                'is_active' => false,
                'approval_target_step' => null,
                'rejection_action' => 'reject',
                'rejection_target_step' => null,
            ]));
    }
}
