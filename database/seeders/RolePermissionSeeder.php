<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Role;
use App\Models\Permission;

class RolePermissionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 1. Super Admin: All Permissions (Unrestricted)
        $superAdmin = Role::where('role_name', 'Super Admin')->first();
        if ($superAdmin) {
            $allPermissions = Permission::all();
            $superAdmin->permissions()->sync($allPermissions);
            $this->command->info('Super Admin permissions granted (ALL).');
        }

        // 2. Admin: All Permissions EXCEPT Permission Management (System Safety)
        $admin = Role::where('role_name', 'Admin')->first();
        if ($admin) {
            $adminPermissions = Permission::where('resource', '!=', 'permission')->get();
            $admin->permissions()->sync($adminPermissions);
            $this->command->info('Admin permissions granted (All except Permission Management).');
        }

        // 3. Manager: Read, Create, Update (No Delete)
        $manager = Role::where('role_name', 'Manager')->first();
        if ($manager) {
            $managerPermissions = Permission::whereIn('action', ['read', 'create', 'update'])
                ->where('resource', '!=', 'permission') // Cannot manage permissions
                ->get();
            $manager->permissions()->sync($managerPermissions);
            $this->command->info('Manager permissions granted (Read/Create/Update, No Delete).');
        }

        // 4. Agent: Read & Update (Day-to-day operations)
        $agent = Role::where('role_name', 'Agent')->first();
        if ($agent) {
            $agentPermissions = Permission::whereIn('action', ['read', 'update'])
                ->whereNotIn('resource', ['permission', 'user', 'application', 'master_category']) // Operational only
                ->get();
            $agent->permissions()->sync($agentPermissions);
            $this->command->info('Agent permissions granted (Read/Update operational).');
        }

        // 5. Editor: Read, Create, Update, Delete (Content Management)
        $editor = Role::where('role_name', 'Editor')->first();
        if ($editor) {
            $editorPermissions = Permission::whereIn('action', ['read', 'create', 'update', 'delete'])
                ->whereNotIn('resource', ['permission', 'user', 'application', 'master_category', 'finance']) // Content only
                ->get();
            $editor->permissions()->sync($editorPermissions);
            $this->command->info('Editor permissions granted (CRUD on Content).');
        }

        // 6. Staff: Read & Create (Basic Input)
        $staff = Role::where('role_name', 'Staff')->first();
        if ($staff) {
            $staffPermissions = Permission::whereIn('action', ['read', 'create'])
                ->whereNotIn('resource', ['permission', 'user', 'application', 'master_category'])
                ->get();
            $staff->permissions()->sync($staffPermissions);
            $this->command->info('Staff permissions granted (Read/Create).');
        }

        // 7. Viewer: Read Only
        $viewer = Role::where('role_name', 'Viewer')->first();
        if ($viewer) {
            $readPermissions = Permission::where('action', 'read')->get();
            $viewer->permissions()->sync($readPermissions);
            $this->command->info('Viewer permissions granted (Read Only).');
        }
    }
}
