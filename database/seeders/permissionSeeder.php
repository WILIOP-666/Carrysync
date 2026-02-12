<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Permission;

class permissionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $modules = [
            'CRM' => [
                'clients' => 'Client Management',
                'partner' => 'Partner Management',
                'company' => 'Company Management',
                'user' => 'User Management',
                'permission' => 'Permission Management',
                'product' => 'Product Management',
                'workflow' => 'Workflow Management',
                'application' => 'Application Management',
                'master_category' => 'Master Category Management',
            ],
            'Finance' => [
                'invoices' => 'Invoice Management',
                'payments' => 'Payment Management',
            ],
            'HR' => [
                'employees' => 'Employee Management',
                'attendance' => 'Attendance Management',
            ],
        ];

        $actions = [
            'create' => 'Create',
            'read' => 'View',
            'update' => 'Edit',
            'delete' => 'Delete',
        ];

        foreach ($modules as $resource => $features) {
            foreach ($features as $feature => $displayBase) {
                foreach ($actions as $action => $actionDisplay) {
                    Permission::create([
                        'permission_name' => "{$feature}.{$action}",
                        'resource' => $resource,
                        'action' => $action,
                        'display_name' => "{$actionDisplay} {$displayBase}",
                        'description' => "Allows user to {$action} {$feature}",
                    ]);
                }
            }
        }
    }
}
