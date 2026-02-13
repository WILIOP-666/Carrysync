<?php

namespace Database\Seeders;

use App\Models\Role;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        $roles = [
            ['role_name' => 'Super Admin', 'description' => 'Can manage all system settings, users, roles, permissions, billing, and configurations. Has unrestricted access to all modules and can perform irreversible actions such as system-wide deletions and role assignments.' ],
            ['role_name' => 'Admin', 'description' => 'Can manage users, roles, and most system settings. Has access to all operational features but cannot modify core system configurations or ownership-level settings reserved for Super Admin.' ],
            ['role_name' => 'Manager', 'description' => 'Can manage assigned teams, review reports, approve or reject tasks, and edit data within their scope. Has limited administrative access but cannot manage system settings or user roles.' ],
            ['role_name' => 'Agent', 'description' => 'Can perform day-to-day operations, manage assigned tasks, and update records. Has restricted access to administrative settings and cannot modify system configurations or user roles.' ],
            ['role_name' => 'Editor', 'description' => 'Can create, edit, and delete content within their assigned modules. Has no administrative privileges and cannot manage users, roles, or system settings.' ],
            ['role_name' => 'Staff', 'description' => 'Can perform basic operational tasks and access assigned modules. Has limited permissions and cannot modify system configurations or user roles.' ],
            ['role_name' => 'Viewer', 'description' => 'Can only view data and reports. Has no access to edit, create, or delete any records. Cannot access administrative settings.'],
        ];

        foreach ($roles as $roleData) {
            $role = Role::updateOrCreate(
                ['role_name' => $roleData['role_name']],
                ['description' => $roleData['description']]
            );

            // Assign Permissions
            if ($role->role_name === 'Super Admin') {
                \App\Models\Permission::chunk(100, function ($permissions) use ($role) {
                    $role->permissions()->syncWithoutDetaching($permissions->pluck('id'));
                });
            } elseif ($role->role_name === 'Viewer') {
                $readPermissions = \App\Models\Permission::where('action', 'read')->pluck('id');
                $role->permissions()->syncWithoutDetaching($readPermissions);
            }
        }
    }
}
