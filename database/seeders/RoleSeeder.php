<?php

namespace Database\Seeders;

use App\Models\Role;
use Illuminate\Database\Seeder;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        $roles = [
            ['role_name' => 'Super Admin', 'description' => 'Can manage all system settings, users, roles, permissions, billing, and configurations.'],
            ['role_name' => 'Admin', 'description' => 'Can manage users, roles, and most system settings.'],
            ['role_name' => 'Manager', 'description' => 'Can manage assigned teams, review reports, approve or reject tasks, and edit data within their scope.'],
            ['role_name' => 'Agent', 'description' => 'Can perform day-to-day operations, manage assigned tasks, and update records.'],
            ['role_name' => 'Editor', 'description' => 'Can create, edit, and delete content within their assigned modules.'],
            ['role_name' => 'Staff', 'description' => 'Can perform basic operational tasks and access assigned modules.'],
            ['role_name' => 'Viewer', 'description' => 'Can access basic modules.'],
        ];

        foreach ($roles as $roleData) {
            Role::updateOrCreate(
                ['role_name' => $roleData['role_name']],
                ['description' => $roleData['description']]
            );
        }
    }
}