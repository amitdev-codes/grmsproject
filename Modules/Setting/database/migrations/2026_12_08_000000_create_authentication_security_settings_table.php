<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('authentication_security_settings', function (Blueprint $table): void {
            $table->id();
            $table->boolean('force_password_change_on_first_login')->default(true);
            $table->unsignedSmallInteger('password_expiry_days')->default(90);
            $table->unsignedSmallInteger('login_throttle_limit_per_minute')->default(5);
            $table->unsignedSmallInteger('failed_login_attempt_limit')->default(5);
            $table->timestamps();
        });

        Schema::table('users', function (Blueprint $table): void {
            $table->boolean('must_change_password')->default(true);
            $table->timestamp('password_changed_at')->nullable();
            $table->unsignedSmallInteger('failed_login_attempts')->default(0);
            $table->timestamp('locked_at')->nullable()->index();
        });

        DB::table('users')
            ->whereNull('password_changed_at')
            ->update(['password_changed_at' => now()]);

        DB::table('authentication_security_settings')->insert([
            'id' => 1,
            'force_password_change_on_first_login' => true,
            'password_expiry_days' => 90,
            'login_throttle_limit_per_minute' => 5,
            'failed_login_attempt_limit' => 5,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropIndex(['locked_at']);
            $table->dropColumn([
                'must_change_password',
                'password_changed_at',
                'failed_login_attempts',
                'locked_at',
            ]);
        });

        Schema::dropIfExists('authentication_security_settings');
    }
};
