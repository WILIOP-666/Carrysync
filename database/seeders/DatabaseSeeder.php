<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Role;
use App\Models\Client;
use App\Models\DegreeLevel;
use App\Models\Institution;
use App\Models\SubjectArea;
use App\Models\EducationBackground;
use App\Models\EnglishTestScore;
use App\Models\OtherTestScore;
use App\Models\MasterEnglishTest;
use App\Models\MasterOtherTest;
use App\Models\OfficeBranch;
use App\Models\MasterCategory;
use App\Models\PartnerType;
use Illuminate\Database\Seeder;
use App\Models\Client;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {

        // ── 1. CORE SYSTEM MASTERS ──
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
        ]);

        $branch = OfficeBranch::where('is_default', true)->firstOrFail();
        $superAdminRole = Role::where('role_name', 'Super Admin')->firstOrFail();
        $staffRole = Role::where('role_name', 'Staff')->firstOrFail();

        // ── 2. CORE USERS ──
        // Primary Admin
        $admin = User::firstOrCreate(
            ['email' => 'admin@gmail.com'],
            [
                'name' => 'Admin User',
                'password' => bcrypt('password'),
                'role_id' => $superAdminRole->role_id,
                'office_branch_id' => $branch->office_branch_id,
                'email_verified_at' => now(),
            ]
        );

        // Test User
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

        // Additional Team Users
        $this->call([
            UserTeamSeeder::class,
        ]);

        // ── 3. DEMO CLIENTS (DETERMINISTIC) ──
        // We seed Leo Septimus first because EducationSeeder depends on him.
        $leo = Client::firstOrCreate(
            ['email' => 'leo.septimus@example.com'],
            [
                'name' => 'Leo Septimus',
                'dob' => '1990-09-16',
                'rating' => 5,
                'assignee_id' => $admin->id,
                'office_branch_id' => $branch->office_branch_id,
            ]
        );

        // ── 4. MODULE SPECIFIC SEEDERS ──
        $this->call([
            PartnerBranchSeeder::class,
            EducationSeeder::class,      // Seeds Master Degree/Institutions + Leo's Education
            ApplicationSeeder::class,    // Seeds Workflows, Partners, Products
            ClientSeeder::class,         // Seeds random clients + applications
            TaskSeeder::class,
            StagesDocumentSeeder::class,
        ]);
    }
}