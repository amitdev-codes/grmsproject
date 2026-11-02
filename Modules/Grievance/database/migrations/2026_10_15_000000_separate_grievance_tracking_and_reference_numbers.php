<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('grievances', function (Blueprint $table): void {
            $table->string('tracking_no', 20)->nullable()->unique();
            $table->boolean('complainant_acknowledged')->default(false);
            $table->timestamp('complainant_acknowledged_at')->nullable();
            $table->string('complainant_signature_name')->nullable();
            $table->date('complainant_signature_date')->nullable();
            $table->timestamp('formally_registered_at')->nullable();
            $table->foreignId('formally_registered_by')->nullable()->constrained('users')->nullOnDelete();
            $table->index('formally_registered_at');
        });

        DB::table('grievances')->whereNull('tracking_no')->orderBy('id')->chunkById(500, function ($grievances): void {
            foreach ($grievances as $grievance) {
                DB::table('grievances')->where('id', $grievance->id)->update([
                    'tracking_no' => 'TRK-LEGACY-'.str_pad((string) $grievance->id, 8, '0', STR_PAD_LEFT),
                ]);
            }
        });

        DB::table('grievances')
            ->whereNotNull('reference_no')
            ->whereNull('formally_registered_at')
            ->update([
                'formally_registered_at' => DB::raw('created_at'),
                'formally_registered_by' => DB::raw('registered_by'),
            ]);

        Schema::table('grievances', function (Blueprint $table): void {
            $table->string('tracking_no', 20)->nullable(false)->change();
            $table->string('reference_no', 20)->nullable()->change();
        });
    }

    public function down(): void
    {
        DB::table('grievances')->whereNull('reference_no')->orderBy('id')->chunkById(500, function ($grievances): void {
            foreach ($grievances as $grievance) {
                DB::table('grievances')->where('id', $grievance->id)->update([
                    'reference_no' => 'GRM-ROLLBACK-'.str_pad((string) $grievance->id, 6, '0', STR_PAD_LEFT),
                ]);
            }
        });

        Schema::table('grievances', function (Blueprint $table): void {
            $table->dropForeign(['formally_registered_by']);
            $table->dropIndex(['formally_registered_at']);
            $table->dropUnique(['tracking_no']);
            $table->dropColumn([
                'tracking_no',
                'complainant_acknowledged',
                'complainant_acknowledged_at',
                'complainant_signature_name',
                'complainant_signature_date',
                'formally_registered_at',
                'formally_registered_by',
            ]);
            $table->string('reference_no', 20)->nullable(false)->change();
        });
    }
};
