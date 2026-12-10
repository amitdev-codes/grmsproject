<?php

namespace Modules\UserManagement\Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RoleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        $defaultRoles = config('usermanagement.default_roles', []);
        $rolePermissionsConfig = config('usermanagement.role_permissions', []);
        $permissionsConfig = config('usermanagement.permissions', []);
        $allPermissions = Permission::pluck('name')->all();

        foreach ($defaultRoles as $roleData) {
            $role = Role::updateOrCreate(
                ['code' => $roleData['code']],
                [
                    'name' => $roleData['name'],
                    'name_st' => $roleData['name_st'],
                    'code' => $roleData['code'],
                    'status' => $roleData['status'],
                    'guard_name' => 'web',
                ]
            );

            $rolePermissions = $rolePermissionsConfig[$roleData['name']] ?? [];

            if ($rolePermissions === '*' || (is_array($rolePermissions) && in_array('*', $rolePermissions, true))) {
                $role->syncPermissions($allPermissions);
                $this->command->info("✅ {$role->name}: ALL permissions (" . count($allPermissions) . ')');

                continue;
            }

            $expanded = $this->expandPermissions($rolePermissions, $permissionsConfig);
            $expanded = $this->applyMenuRoleRules($expanded, $roleData['code']);
            $role->syncPermissions($expanded);

            $this->command->info("✅ {$role->name}: " . count($expanded) . ' permissions');
        }
    }

    private function expandPermissions(array $rolePermissions, array $permissionsConfig): array
    {
        $expanded = [];
        foreach ($rolePermissions as $permission) {
            if (str_ends_with($permission, '.*')) {
                $resource = str_replace('.*', '', $permission);
                foreach ($permissionsConfig[$resource] ?? [] as $action) {
                    $expanded[] = "{$resource}.{$action}";
                }
            } else {
                $expanded[] = $permission;
            }
        }

        return array_unique($expanded);
    }

    /**
     * Keep menu-level access rules consistent even for roles configured with '*'.
     * Grievance case permissions are intentionally left as configured per role.
     */
    private function applyMenuRoleRules(array $permissions, string $roleCode): array
    {
        if ($roleCode === 'SUPER_ADMIN') {
            return array_values(array_unique($permissions));
        }

        $adminRoles = ['SUPER_ADMIN', 'IT_ADMIN'];
        $adminOnlyResources = [
            // Master menu and its submenus
            'districts', 'divisions', 'sections', 'project_types', 'projects', 'service_providers',
            // Grievance setup menus and submenus
            'grievance_categories', 'grievance_channels', 'grievance_escalations',
            'grievance_workflow_steps', 'grievance_sla_policies', 'grievance_escalation_rules',
            'grievance_delay_notices',
            // User management menus and submenus
            'users', 'roles', 'permissions', 'offices',
            'contacts',
            // Settings menu, excluding protected settings below
            'application_settings', 'email_settings', 'sms_settings', 'translations',
        ];

        $adminOnlyPrefixes = array_map(static fn (string $resource): string => $resource.'.', $adminOnlyResources);
        $protectedPrefixes = ['activity_logs.', 'audit_logs.', 'logs.', 'page_view_counters.',
            'grievance_intake_security_settings.', 'system_maintenance.'];

        $permissions = array_filter($permissions, static function (string $permission) use (
            $adminRoles,
            $adminOnlyPrefixes,
            $protectedPrefixes,
            $roleCode
        ): bool {
            foreach ($protectedPrefixes as $prefix) {
                if (str_starts_with($permission, $prefix)) {
                    return false;
                }
            }

            if (! in_array($roleCode, $adminRoles, true)) {
                foreach ($adminOnlyPrefixes as $prefix) {
                    if (str_starts_with($permission, $prefix)) {
                        return false;
                    }
                }
            }

            return true;
        });

        // Reports and dashboard are available to every role. The dashboard has no
        // permission gate; reports use reports.view in the navigation.
        $permissions[] = 'reports.view';
        $permissions[] = 'reports.export';
        $permissions[] = 'investigation_reports.view';
        // Notifications are private to each user, so every role needs access
        // to open and update the read state of its own notifications.
        $permissions[] = 'notifications.view';
        $permissions[] = 'notifications.edit';

        if ($roleCode === 'IT_ADMIN') {
            $permissions[] = 'contacts.view';
            $permissions[] = 'contacts.edit';
        }

        return array_values(array_unique($permissions));
    }
}
