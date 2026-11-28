<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('project_types', function (Blueprint $table): void {
            $table->string('category', 50)->default('category1');
            $table->json('assigned_role')->nullable();
            $table->string('office', 50)->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('project_types', function (Blueprint $table): void {
            $table->dropColumn(['category', 'assigned_role', 'office']);
        });
    }
};
