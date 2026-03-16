<?php

namespace Database\Seeders;

use App\Models\Permission;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str; // Tambahkan ini untuk helper string

class PermissionsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // New Structure Model
        $structure = [
            'CRM' => [
                'Client',
                'Service',
                'Partner',
                'Product',
                'Application',
                'Account',
                'Team User',
                'Team Permission',
                'Task',
                'Report',
            ],
            'Settings' => [
                'Company',
                'Users',
                'Manage Tags',
                'Services',
                'Workflows',
                'Templates',
                'Accounts',
                'Email',
                'Subscription',
                'Import Files',
                'Custom Field',
                'Advance Automation',
                'API & Integration',
            ],
        ];

        $actions = ['read', 'create', 'update', 'delete'];

        foreach ($structure as $group => $resources) {
            foreach ($resources as $resourcePx) {
                // Menggunakan Str::slug agar "API & Integration" menjadi "api_integration"
                // dan "Team User" menjadi "team_user"
                $resourceSlug = Str::slug($resourcePx, '_');

                foreach ($actions as $action) {
                    $permissionName = "{$resourceSlug}.{$action}";

                    // Create permission
                    Permission::firstOrCreate(
                        ['permission_name' => $permissionName],
                        [
                            'resource' => $group, // 'CRM' atau 'Settings'
                            'action' => $action, // e.g., 'read', 'create'
                            'display_name' => ucfirst($action) . " " . $resourcePx, // e.g., 'Read Client'
                            'description' => "Allows {$action} access to {$resourcePx}",
                        ]
                    );
                }
            }
        }
    }
}