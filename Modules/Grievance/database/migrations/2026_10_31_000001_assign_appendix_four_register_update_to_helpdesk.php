<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('grievance_workflow_steps')
            ->where('workflow_key', 'default')
            ->where('step_number', 9)
            ->where('action_type', 'monitoring')
            ->where('role_name', 'Executive')
            ->update(['role_name' => 'Helpdesk Officer']);
    }

    public function down(): void
    {
        DB::table('grievance_workflow_steps')
            ->where('workflow_key', 'default')
            ->where('step_number', 9)
            ->where('action_type', 'monitoring')
            ->where('role_name', 'Helpdesk Officer')
            ->update(['role_name' => 'Executive']);
    }
};
