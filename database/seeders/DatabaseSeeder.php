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
use App\Models\MasterEmail; // Ensure this is not used if not existing, but mainly focused on User
use Illuminate\Support\Facades\DB;
use App\Models\MasterEnglishTest;
use App\Models\MasterOtherTest;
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
        // ── 1. CORE SYSTEM MASTERS ──
        $this->call([
            TagsSeeder::class,
            MasterCategorySeeder::class,
            ServiceSettingsSeeder::class,
            OfficeBranchSeeder::class,
            RoleSeeder::class,          
            PermissionsSeeder::class,   
            RolePermissionSeeder::class,
            ProductTypeSeeder::class,
            PartnerTypeSeeder::class,
        ]);

        $branch = OfficeBranch::where('is_default', true)->firstOrFail();
        $allBranch = OfficeBranch::where('office_name', 'All')->firstOrFail();
        $superAdminRole = Role::where('role_name', 'Super Admin')->firstOrFail();
        // $staffRole = Role::where('role_name', 'Staff')->firstOrFail();
        $viewerRole = Role::where('role_name', 'Viewer')->firstOrFail();

        // ── 2. CORE USERS ──
        // Primary Admin (Super Admin)
        $admin = User::firstOrCreate(
            ['email' => 'admin@gmail.com'],
            [
                'name' => 'Admin User',
                'title' => 'System Administrator',
                'password' => bcrypt('password'),
                'role_id' => $superAdminRole->role_id, // <-- Pastikan ini memanggil Super Admin
                'office_branch_id' => $allBranch->office_branch_id, 
                'email_verified_at' => now(),
            ]
        );

        // Attach to user_teams pivot table
        if (!DB::table('user_teams')->where('user_id', $admin->id)->where('role_id', $superAdminRole->role_id)->exists()) {
            $admin->roles()->attach($superAdminRole->role_id, [
                'office_branch_id' => $allBranch->office_branch_id,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        // Test User (Viewer)
        $testUser = User::firstOrCreate(
            ['email' => 'user@gmail.com'],
            [
                'name' => 'Test User',
                'title' => 'Guest Observer',
                'password' => bcrypt('password'),
                'role_id' => $viewerRole->role_id, // <-- UBAH DI SINI menggunakan $viewerRole
                'office_branch_id' => $branch->office_branch_id, 
                'email_verified_at' => now(),
            ]
        );

        // Attach to user_teams pivot table
        if (!DB::table('user_teams')->where('user_id', $testUser->id)->where('role_id', $viewerRole->role_id)->exists()) {
            $testUser->roles()->attach($viewerRole->role_id, [
                'office_branch_id' => $branch->office_branch_id,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        // Additional Team Users
        $this->call([
            UserTeamSeeder::class,
        ]);

        // ── 3. DEMO CLIENTS (DETERMINISTIC) ──
        $leo = Client::firstOrCreate(
            ['email' => 'leo.septimus@example.com'],
            [
                'name' => 'Leo Septimus',
                'dob' => '1990-09-16',
                'rating' => 5,
                'assignee_id' => $admin->id,
                // Client ini masuk ke cabang default
                'office_branch_id' => $branch->office_branch_id,
            ]
        );

        // ── 4. MODULE SPECIFIC SEEDERS ──
        $this->call([
            PartnerBranchSeeder::class,
            EducationSeeder::class,      
            ApplicationSeeder::class,    
            ClientSeeder::class,         
            StagesDocumentSeeder::class,
            TaskSeeder::class,
        ]);
    }
}
