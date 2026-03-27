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
        // 1. Definisikan slug resource berdasarkan gambar
        // Halaman yang bisa diakses oleh "ALL"
        $allRolesResources = [
            'client', 'service', 'partner', 'product', 'application', 'task', 'report', // CRM
            'company' // Settings
        ];

        // Halaman yang bisa diakses oleh "SUPER ADMIN, ADMIN, MANAGER"
        $managerResources = array_merge($allRolesResources, [
            'account', // CRM
            'users'    // Settings
        ]);

        // Halaman yang bisa diakses oleh "SUPER ADMIN, ADMIN"
        $adminResources = array_merge($managerResources, [
            'team_user', 'team_permission', // CRM
            'manage_tags', 'services', 'workflows', 'templates', 'accounts', 'email', 'subscription', 'import_files', 'custom_field', 'advance_automation', 'api_integration' // Settings
        ]);

        // 2. Ambil semua Role dari database
        $superAdmin = Role::where('role_name', 'Super Admin')->first();
        $admin      = Role::where('role_name', 'Admin')->first();
        $manager    = Role::where('role_name', 'Manager')->first();
        
        // Asumsi "ALL" mencakup role operasional lainnya di database Anda
        $otherRoles = Role::whereNotIn('role_name', ['Super Admin', 'Admin', 'Manager'])->get();

        // 3. Helper untuk mendapatkan ID Permission (CRUD penuh) berdasarkan daftar resource
        $getPermissionIds = function (array $resources) {
            $actions = ['read', 'create', 'update', 'delete'];
            $permissionNames = [];
            
            foreach ($resources as $resource) {
                foreach ($actions as $action) {
                    $permissionNames[] = "{$resource}.{$action}";
                }
            }
            
            return Permission::whereIn('permission_name', $permissionNames)->pluck('id');
        };

        // 4. Assign Permissions ke masing-masing Role
        if ($superAdmin) {
            $superAdmin->permissions()->sync($getPermissionIds($adminResources));
            $this->command->info('Super Admin permissions granted.');
        }

        if ($admin) {
            $admin->permissions()->sync($getPermissionIds($adminResources));
            $this->command->info('Admin permissions granted.');
        }

        if ($manager) {
            $manager->permissions()->sync($getPermissionIds($managerResources));
            $this->command->info('Manager permissions granted.');
        }

        // Assign untuk "ALL" (Role lainnya seperti Agent, Editor, Staff, Viewer)
        foreach ($otherRoles as $role) {
            $role->permissions()->sync($getPermissionIds($allRolesResources));
            $this->command->info("{$role->role_name} permissions granted (ALL Resources).");
        }
    }
}