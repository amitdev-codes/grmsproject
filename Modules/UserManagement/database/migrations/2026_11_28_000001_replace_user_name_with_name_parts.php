<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->string('first_name')->nullable();
            $table->string('middle_name')->nullable();
            $table->string('last_name')->nullable();
        });

        DB::table('users')
            ->select(['id', 'name'])
            ->orderBy('id')
            ->chunkById(500, function ($users): void {
                foreach ($users as $user) {
                    $parts = preg_split('/\s+/', trim((string) $user->name), -1, PREG_SPLIT_NO_EMPTY) ?: [];
                    $firstName = array_shift($parts) ?? '';
                    $lastName = count($parts) > 0 ? array_pop($parts) : '';

                    DB::table('users')
                        ->where('id', $user->id)
                        ->update([
                            'first_name' => $firstName,
                            'middle_name' => $parts === [] ? null : implode(' ', $parts),
                            'last_name' => $lastName,
                        ]);
                }
            });

        Schema::table('users', function (Blueprint $table): void {
            $table->dropColumn('name');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->string('name')->nullable();
        });

        DB::table('users')
            ->select(['id', 'first_name', 'middle_name', 'last_name'])
            ->orderBy('id')
            ->chunkById(500, function ($users): void {
                foreach ($users as $user) {
                    $name = collect([
                        $user->first_name,
                        $user->middle_name,
                        $user->last_name,
                    ])->filter(fn (?string $part): bool => filled($part))->implode(' ');

                    DB::table('users')->where('id', $user->id)->update(['name' => $name]);
                }
            });

        Schema::table('users', function (Blueprint $table): void {
            $table->dropColumn(['first_name', 'middle_name', 'last_name']);
            $table->string('name')->nullable(false)->change();
        });
    }
};
