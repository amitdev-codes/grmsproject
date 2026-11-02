<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('grievance_delay_notices', function (Blueprint $table): void {
            $table->string('reference_no')->nullable()->after('created_by');
            $table->string('investigating_officer_name')->nullable()->after('reference_no');
            $table->date('complaint_lodged_at')->nullable()->after('investigating_officer_name');
            $table->date('acknowledgement_date')->nullable()->after('complaint_lodged_at');
        });
    }

    public function down(): void
    {
        Schema::table('grievance_delay_notices', function (Blueprint $table): void {
            $table->dropColumn([
                'reference_no',
                'investigating_officer_name',
                'complaint_lodged_at',
                'acknowledgement_date',
            ]);
        });
    }
};
