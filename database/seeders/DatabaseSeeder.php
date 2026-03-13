<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Role;
use App\Models\OfficeBranch;
use Illuminate\Database\Seeder;
use App\Models\Client;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {

        $this->call([
            TagsSeeder::class,
            MasterCategorySeeder::class,
            ServiceSettingsSeeder::class,
            OfficeBranchSeeder::class,
            RoleSeeder::class,
            PermissionSeeder::class,
            RolePermissionSeeder::class,
            ProductTypeSeeder::class,
            PartnerTypeSeeder::class,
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

        // Sample client for education-related demo data
        Client::firstOrCreate(
            ['email' => 'leo.septimus@example.com'],
            [
                'name' => 'Leo Septimus',
                'dob' => '1990-09-16',
                'rating' => 5,
                'assignee_id' => User::where('email', 'admin@gmail.com')->value('id'),
                'office_branch_id' => $branch->office_branch_id,
            ]
        );

        // Education module seeds (masters + sample rows for education table)
        $this->call([
            EducationSeeder::class,
        ]);

        // ── Applications (depends on: branches, roles, categories, users) ──
        $this->call([
            ApplicationSeeder::class,
            ClientSeeder::class,
            PartnerBranchSeeder::class,
            TaskSeeder::class,
            StagesDocumentSeeder::class,
        ]);
    }
}
