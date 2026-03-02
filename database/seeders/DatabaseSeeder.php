<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Roles;
use App\Models\Client;
use App\Models\DegreeLevel;
use App\Models\Institution;
use App\Models\SubjectArea;
use App\Models\EducationBackground;
use App\Models\EnglishTestScore;
use App\Models\OtherTestScore;
use App\Models\MasterEnglishTest;
use App\Models\MasterOtherTest;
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
        $admin=User::firstOrCreate(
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

        // --- 3. SEED DROPDOWN OPTIONS ---
        $school = DegreeLevel::firstOrCreate(['name' => 'School']);
        $highschool  = DegreeLevel::firstOrCreate(['name' => 'High School']);
        $certificate  = DegreeLevel::firstOrCreate(['name' => 'Certificate']);
        $diploma  = DegreeLevel::firstOrCreate(['name' => 'Diploma']);
        $advance  = DegreeLevel::firstOrCreate(['name' => 'Advance Diploma']);
        $graduate  = DegreeLevel::firstOrCreate(['name' => 'Graduate Diploma']);
        $bachelor  = DegreeLevel::firstOrCreate(['name' => 'Bachelor']);
        $master    = DegreeLevel::firstOrCreate(['name' => 'Master']);
        $mres = DegreeLevel::firstOrCreate(['name' => 'Master Research']);
        $phd  = DegreeLevel::firstOrCreate(['name' => 'PHD']);
        $non  = DegreeLevel::firstOrCreate(['name' => 'Non AQF Award']);

        $agrivm = Institution::firstOrCreate(['name' => 'Agriculture and Veterinary Medicine']);
        $appScience = Institution::firstOrCreate(['name' => 'Applied and Pure Science']);
        $arch = Institution::firstOrCreate(['name' => 'Architecture and Construction']);
        $business = Institution::firstOrCreate(['name' => 'Business and Management']);
        $comScience = Institution::firstOrCreate(['name' => 'Computer Science and IT']);
        $art = Institution::firstOrCreate(['name' => 'Creative Arts and Design']);
        $edu = Institution::firstOrCreate(['name' => 'Education and Training']);
        $engineering = Institution::firstOrCreate(['name' => 'Engineering']);
        $health = Institution::firstOrCreate(['name' => 'Health and Medicine']);
        $humanities = Institution::firstOrCreate(['name' => 'Humanities']);
        $law = Institution::firstOrCreate(['name' => 'Law']);
        $personalCare = Institution::firstOrCreate(['name' => 'Personal Care and Fitness']);
        $socialStud = Institution::firstOrCreate(['name' => 'Social Studies and Media']);
        $travel = Institution::firstOrCreate(['name' => 'Travel and Hospitality']);
        
        $agri = SubjectArea::firstOrCreate(['name' => 'Agriculture']);
        $farm = SubjectArea::firstOrCreate(['name' => 'Farm Management']);
        $horticulture = SubjectArea::firstOrCreate(['name' => 'Horticulture']);
        $plantnCrop = SubjectArea::firstOrCreate(['name' => 'Plant and Crop Sciences']);
        $veterinary = SubjectArea::firstOrCreate(['name' => 'Veterinary Medicine']);
        $other = SubjectArea::firstOrCreate(['name' => 'Other Agriculture and Veterinary Medicine Courses']);

        // Master English
        $toefl = MasterEnglishTest::updateOrCreate(['name' => 'TOEFL']);
        $ielts = MasterEnglishTest::updateOrCreate(['name' => 'IELTS']);
        $pte   = MasterEnglishTest::updateOrCreate(['name' => 'PTE']);

        // Master Other
        $sat1 = MasterOtherTest::updateOrCreate(['name' => 'SAT I']);
        $sat2 = MasterOtherTest::updateOrCreate(['name' => 'SAT II']);
        $gre  = MasterOtherTest::updateOrCreate(['name' => 'GRE']);
        $gmat = MasterOtherTest::updateOrCreate(['name' => 'GMAT']);

        // --- 4. SEED CLIENT (LEO SEPTIMUS) ---
        $client = Client::firstOrCreate(
            ['email' => 'leo.septimus@example.com'],
            [
                'name' => 'Leo Septimus',
                'dob' => '1990-09-16',
                'rating' => 5,
                'assignee_id' => $admin->id, // Mencegah error 1364
                'office_branch_id' => $branch->office_branch_id,
            ]
        );

        // --- 5. SEED EDUCATION BACKGROUND ---
        EducationBackground::firstOrCreate(
            [
                'client_id' => $client->client_id, 
                'degree_title' => 'Bachelor'
            ],
            [
                'degree_level_id' => $bachelor->id,
                'institution_id'  => $art->id,
                'subject_area_id' => $farm->id,
                'course_start'    => '2019-01-25',
                'course_end'      => '2022-01-25',
                'academic_score'  => 90,
            ]
        );

        // --- 6. SEED TEST SCORES ---
        EnglishTestScore::updateOrCreate(
            [
                'client_id' => $client->client_id, 
                // Sekarang menggunakan ID dari tabel master, bukan string 'TOEFL'
                'english_test_id' => $toefl->id 
            ],
            [
                'listening' => 90,
                'reading' => 90,
                'writing' => 90,
                'speaking' => 90,
                'overall_score' => 90.0,
            ]
        );

        // Seed Other Test Score
        OtherTestScore::updateOrCreate(
            [
                'client_id' => $client->client_id, 
                // Menggunakan ID dari tabel master
                'other_test_id' => $sat1->id 
            ],
            ['score' => 80]
        );

        // ── Applications (depends on: branches, roles, categories, users) ──
        $this->call([
            ApplicationSeeder::class,
            ClientSeeder::class,
            TaskSeeder::class,
            StagesDocumentSeeder::class,
        ]);
    }
}