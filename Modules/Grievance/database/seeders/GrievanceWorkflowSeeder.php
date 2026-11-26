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
                'name' => 'Registration and consultant assignment',
                'description' => 'The Communication Officer registers the grievance and assigns it to a user in the Consultant office by role and name.',
                'action_type' => 'assign_officer',
                'role_name' => 'Communication Officer',
                'approval_action' => 'advance',
                'rejection_action' => 'reject',
            ],
            [
                'step_number' => 2,
                'name' => 'Consultant investigation',
                'description' => 'The assigned Consultant acknowledges the grievance, records investigation strategy and dated activities, attaches evidence, and records the outcome.',
                'action_type' => 'investigation',
                'role_name' => null,
                'approval_action' => 'advance',
                'rejection_action' => 'return_to_step',
                'rejection_target_step' => 1,
            ],
            [
                'step_number' => 3,
                'name' => 'Grievance Manager review and closure',
                'description' => 'Review the investigation outcome, resolve the grievance, or add another workflow level and change this level to forward when more review is required.',
                'action_type' => 'review',
                'role_name' => 'Grievance Manager',
                'approval_action' => 'resolve',
                'rejection_action' => 'return_to_step',
                'rejection_target_step' => 2,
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
                    'is_final_approval' => false,
                    'is_active' => true,
                ],
            );
        }

        GrievanceWorkflowStep::query()
            ->where('workflow_key', 'default')
            ->where('step_number', '>', 3)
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
