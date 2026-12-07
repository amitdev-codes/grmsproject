<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    private const PERMISSIONS = [
        'investigation_reports.view',
        'investigation_reports.create',
        'investigation_reports.edit',
        'investigation_reports.delete',
    ];

    public function up(): void
    {
        $roleGrants = [
            'Super Admin' => self::PERMISSIONS,
            'Admin' => self::PERMISSIONS,
            'IT Admin' => self::PERMISSIONS,
            'Investigator' => self::PERMISSIONS,
            'Responsible Manager' => ['investigation_reports.view'],
            'GRC Chair' => ['investigation_reports.view'],
            'RD Manager' => ['investigation_reports.view'],
            'Director General' => ['investigation_reports.view'],
        ];

        foreach (self::PERMISSIONS as $permissionName) {
            $permissionId = DB::table('permissions')->where([
                'name' => $permissionName,
                'guard_name' => 'web',
            ])->value('id');

            if (! $permissionId) {
                $permissionId = DB::table('permissions')->insertGetId([
                    'name' => $permissionName,
                    'guard_name' => 'web',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            foreach ($roleGrants as $roleName => $permissions) {
                if (! in_array($permissionName, $permissions, true)) {
                    continue;
                }

                $roleId = DB::table('roles')->where('name', $roleName)->value('id');
                if ($roleId) {
                    DB::table('role_has_permissions')->insertOrIgnore([
                        'permission_id' => $permissionId,
                        'role_id' => $roleId,
                    ]);
                }
            }
        }
    }

    public function down(): void
    {
        $ids = DB::table('permissions')->whereIn('name', self::PERMISSIONS)->pluck('id');
        DB::table('role_has_permissions')->whereIn('permission_id', $ids)->delete();
        DB::table('permissions')->whereIn('id', $ids)->delete();
    }
};
