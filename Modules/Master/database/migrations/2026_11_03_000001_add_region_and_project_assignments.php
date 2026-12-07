<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('districts', function (Blueprint $table) {
            $table->foreignId('division_id')->nullable()->after('name_st')->constrained()->nullOnDelete();
        });

        foreach ([
            'NR' => ['BE', 'BB', 'LE'],
            'CR' => ['MS'],
            'SR' => ['MF', 'MH', 'MK', 'QN', 'QT', 'TT'],
        ] as $divisionCode => $districtCodes) {
            $divisionId = DB::table('divisions')->where('code', $divisionCode)->value('id');

            if ($divisionId) {
                DB::table('districts')->whereIn('code', $districtCodes)->update(['division_id' => $divisionId]);
            }
        }

        Schema::table('projects', function (Blueprint $table) {
            $table->string('project_contract_refrence_no')->nullable()->after('title');
            $table->decimal('total_distance_km', 10, 2)->nullable()->after('project_contract_refrence_no');
            $table->string('project_location')->nullable()->after('total_distance_km');
        });

        DB::table('projects')
            ->whereNotNull('district_id')
            ->update(['division_id' => DB::raw('(SELECT division_id FROM districts WHERE districts.id = projects.district_id)')]);

        Schema::table('users', function (Blueprint $table) {
            $table->foreignId('project_id')->nullable()->after('section_id')->constrained()->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropConstrainedForeignId('project_id');
        });

        Schema::table('projects', function (Blueprint $table) {
            $table->dropColumn([
                'project_contract_refrence_no',
                'total_distance_km',
                'project_location',
            ]);
        });

        Schema::table('districts', function (Blueprint $table) {
            $table->dropConstrainedForeignId('division_id');
        });
    }
};
