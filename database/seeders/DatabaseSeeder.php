<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Role;
use App\Models\OfficeBranch;
use App\Models\MasterCategory;
use App\Models\PartnerType;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {

        $this->call([
            TagsSeeder::class,
            ServiceSettingsSeeder::class,
            // other seeder ...
        ]);

        // Create Roles first
        $adminRole = Role::firstOrCreate(
            ['role_name' => 'Super Admin'],
            ['role_name' => 'Super Admin']
        );
        $this->call([
            OfficeBranchSeeder::class,
            PermissionSeeder::class,
            RoleSeeder::class,
            MasterCategorySeeder::class,
            ProductTypeSeeder::class,
            PartnerTypeSeeder::class,
            RolePermissionSeeder::class,
            UserTeamSeeder::class,
        ]);

        $branch = OfficeBranch::where('is_default', true)->firstOrFail();

        // Create Roles first
        $superAdminRole = Role::where('role_name', 'Super Admin')->firstOrFail();
        $staffRole = Role::where('role_name', 'Staff')->firstOrFail();

        // Create Admin User
        User::firstOrCreate(
            ['email' => 'admin@gmail.com'],
            [
                'name' => 'Admin User',
                'password' => bcrypt('password'),
                'role_id' => $superAdminRole->role_id,
                'office_branch_id' => $branch->office_branch_id,
                'email_verified_at' => now(),
            ]
        );

        // Create Test User
        User::firstOrCreate(
            ['email' => 'user@gmail.com'],
            [
                'name' => 'Test User',
                'password' => bcrypt('password'),
                'role_id' => $staffRole->role_id,
                'office_branch_id' => $branch->office_branch_id,
                'email_verified_at' => now(),
            ]
        );
    }
}
