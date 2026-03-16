<?php

namespace Database\Seeders;

use App\Models\Permission;
use Illuminate\Database\Seeder;

class PermissionsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Define the structure of Modules and Resources
        // This matches the DUMMY_DATA in the Frontend
        $structure = [
            'CRM' => [
                'Clients',
                'Enquiries',
                'Office Check-ins',
                'Services',
                'Partners',
                'Products',
                'Accounts',
            ],
            'HRMS' => [
                'Employees',
                'Attendance',
                'Leave Management',
                'Payroll',
            ],
            'Accounting' => [
                'Invoices',
                'Expenses',
                'Budgets',
            ],
            'Agrokart' => [
                'Orders',
            ],
        ];

        $actions = ['read', 'create', 'update', 'delete'];

        foreach ($structure as $group => $resources) {
            foreach ($resources as $resourcePx) {
                // Convert "Office Check-ins" to "office_checkins" for the code name
                $resourceSlug = strtolower(str_replace([' ', '-'], '_', $resourcePx));

                foreach ($actions as $action) {
                    $permissionName = "{$resourceSlug}.{$action}";

                    // Create permission
                    Permission::firstOrCreate(
                        ['permission_name' => $permissionName],
                        [
                            'resource' => $group, // e.g., 'CRM'
                            'action' => $action, // e.g., 'read'
                            'display_name' => ucfirst($action) . " " . $resourcePx, // e.g., 'Read Clients'
                            'description' => "Allows {$action} access to {$resourcePx}",
                        ]
                    );
                }
            }
        }
    }
}
