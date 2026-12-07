<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('grievances', function (Blueprint $table): void {
            $table->string('complainant_satisfaction', 20)->nullable()->after('satisfaction_rating');
            $table->timestamp('complainant_satisfaction_at')->nullable()->after('complainant_satisfaction');
        });
    }

    public function down(): void
    {
        Schema::table('grievances', function (Blueprint $table): void {
            $table->dropColumn(['complainant_satisfaction', 'complainant_satisfaction_at']);
        });
    }
};
