<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('investigation_reports', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('grievance_id')->constrained()->cascadeOnDelete();
            $table->string('reference_no', 50);
            $table->string('complainant_name')->nullable();
            $table->string('investigating_officer_name');
            $table->date('report_date');
            $table->text('grievance_details');
            $table->longText('investigation_process');
            $table->longText('review_details');
            $table->string('finding', 30);
            $table->longText('proposed_resolution')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();
            $table->index(['reference_no', 'report_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('investigation_reports');
    }
};
