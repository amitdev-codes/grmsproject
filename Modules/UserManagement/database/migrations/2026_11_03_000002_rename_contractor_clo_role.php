<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('roles')
            ->where('code', 'CONTRACTOR_CLO')
            ->update([
                'name' => 'Community Liaison Officer',
                'name_st' => 'Ofisiri ea Likamano le Sechaba',
            ]);

        if (DB::getSchemaBuilder()->hasTable('grievance_workflow_steps')) {
            DB::table('grievance_workflow_steps')
                ->where('role_name', 'Contractor CLO')
                ->update(['role_name' => 'Community Liaison Officer']);
        }
    }

    public function down(): void
    {
        DB::table('roles')
            ->where('code', 'CONTRACTOR_CLO')
            ->update([
                'name' => 'Contractor CLO',
                'name_st' => 'Ofisiri ea Likamano le Sechaba',
            ]);

        if (DB::getSchemaBuilder()->hasTable('grievance_workflow_steps')) {
            DB::table('grievance_workflow_steps')
                ->where('role_name', 'Community Liaison Officer')
                ->update(['role_name' => 'Contractor CLO']);
        }
    }
};
