<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('grievances', function (Blueprint $table): void {
            $table->string('complainant_title', 30)->nullable();
            $table->string('complainant_first_name', 100)->nullable();
            $table->string('complainant_surname', 100)->nullable();
            $table->text('complainant_address')->nullable();
            $table->string('complainant_postcode', 20)->nullable();
            $table->string('complainant_mobile_phone', 30)->nullable();
            $table->string('preferred_contact_method', 20)->nullable();
            $table->boolean('informal_resolution_attempted')->nullable();
            $table->text('informal_resolution_details')->nullable();
            $table->text('previous_grievance_details')->nullable();
            $table->boolean('lodged_with_other_agency')->nullable();
            $table->string('other_agency_name')->nullable();
            $table->date('incident_date')->nullable();
            $table->text('people_involved')->nullable();
            $table->text('requested_resolution')->nullable();
        });

        Schema::table('grievance_case_managements', function (Blueprint $table): void {
            $table->string('resolution_route', 20)->nullable();
            $table->boolean('complainant_acknowledged')->nullable();
            $table->boolean('signature_available')->nullable();
            $table->text('signature_unavailable_reason')->nullable();
            $table->date('complainant_signature_date')->nullable();
        });

        Schema::table('grievance_workflow_documents', function (Blueprint $table): void {
            $table->string('document_type', 40)->default('supporting');
        });
    }

    public function down(): void
    {
        Schema::table('grievance_workflow_documents', function (Blueprint $table): void {
            $table->dropColumn('document_type');
        });

        Schema::table('grievance_case_managements', function (Blueprint $table): void {
            $table->dropColumn([
                'resolution_route',
                'complainant_acknowledged',
                'signature_available',
                'signature_unavailable_reason',
                'complainant_signature_date',
            ]);
        });

        Schema::table('grievances', function (Blueprint $table): void {
            $table->dropColumn([
                'complainant_title',
                'complainant_first_name',
                'complainant_surname',
                'complainant_address',
                'complainant_postcode',
                'complainant_mobile_phone',
                'preferred_contact_method',
                'informal_resolution_attempted',
                'informal_resolution_details',
                'previous_grievance_details',
                'lodged_with_other_agency',
                'other_agency_name',
                'incident_date',
                'people_involved',
                'requested_resolution',
            ]);
        });
    }
};
