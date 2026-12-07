<?php

namespace Modules\UserManagement\Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\PermissionRegistrar;

class PermissionSeeder extends Seeder
{
    public function run(): void
    {
        $registrar = app(PermissionRegistrar::class);
        $registrar->forgetCachedPermissions();

        $permissionNames = collect(config('usermanagement.permissions', []))
            ->flatMap(fn (array $actions, string $resource) => collect($actions)
                ->map(fn (string $action) => "{$resource}.{$action}"))
            // Used by StoreGrievanceStatusHistoryRequest's authorization check.
            ->push('manageAuditLog')
            ->unique()
            ->values();

        foreach ($permissionNames as $name) {
            Permission::firstOrCreate([
                'name' => $name,
                'guard_name' => 'web',
            ]);
        }

        $registrar->forgetCachedPermissions();
        $this->command?->info('Created/verified '.$permissionNames->count().' project permissions.');
    }
}
