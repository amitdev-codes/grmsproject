<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('grievance_case_managements', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('grievance_id')->unique()->constrained()->cascadeOnDelete();
            $table->foreignId('responsible_manager_id')->nullable()->constrained('users')->nullOnDelete();

            $table->date('case_received_at')->nullable();
            $table->string('lodged_via', 30)->nullable();
            $table->boolean('registered_on_register')->nullable();
            $table->text('registration_not_done_reason')->nullable();
            $table->string('grievance_type', 40)->nullable();
            $table->string('nature_of_grievance', 50)->nullable();
            $table->string('nature_other')->nullable();
            $table->string('relevant_manager')->nullable();

            $table->boolean('is_appropriate_division_section')->nullable();
            $table->boolean('referred_to_appropriate_section')->nullable();
            $table->date('section_referral_date')->nullable();
            $table->text('section_referral_reason')->nullable();
            $table->foreignId('allocated_investigator_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('investigator_allocated_at')->nullable();
            $table->text('allocation_notes')->nullable();

            $table->boolean('approval_status')->nullable();
            $table->text('approval_not_approved_reason')->nullable();
            $table->text('approval_decision')->nullable();
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('approved_at')->nullable();

            $table->date('acknowledgement_date')->nullable();
            $table->string('proposed_timeframe', 20)->nullable();
            $table->date('proposed_resolution_due_date')->nullable();
            $table->boolean('sufficient_information')->nullable();
            $table->text('additional_information_required')->nullable();
            $table->date('additional_information_requested_at')->nullable();
            $table->json('investigation_strategy')->nullable();
            $table->string('investigation_strategy_other')->nullable();
            $table->text('investigation_stages')->nullable();
            $table->json('recommendations')->nullable();
            $table->string('recommendation_other')->nullable();
            $table->text('recommendation_description')->nullable();

            $table->date('decision_communicated_at')->nullable();
            $table->boolean('complainant_satisfied')->nullable();
            $table->boolean('external_review_advised')->nullable();
            $table->boolean('external_review_requested')->nullable();
            $table->string('referral_authority')->nullable();
            $table->date('referral_date')->nullable();
            $table->boolean('register_updated')->nullable();
            $table->text('register_update_reason')->nullable();
            $table->text('register_notes')->nullable();

            $table->text('informal_outcome')->nullable();
            $table->boolean('informal_resolution_satisfied')->nullable();
            $table->date('informal_recorded_at')->nullable();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['registered_on_register', 'case_received_at']);
            $table->index(['proposed_timeframe', 'proposed_resolution_due_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('grievance_case_managements');
    }
};
