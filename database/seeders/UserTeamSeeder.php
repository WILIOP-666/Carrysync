<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Role;
use App\Models\OfficeBranch;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;

class UserTeamSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 1. Fetch Roles
        $roles = [
            'Superadmin' => Role::where('role_name', 'Super Admin')->first(), // Mapping 'Superadmin' to 'Super Admin'
            'Admin' => Role::where('role_name', 'Admin')->first(),
            'Manager' => Role::where('role_name', 'Manager')->first(),
            'Staff' => Role::where('role_name', 'Staff')->first(),
            'Editor' => Role::where('role_name', 'Editor')->first(),
            'Viewer' => Role::where('role_name', 'Viewer')->first(),
        ];

        // 2. Fetch Branches
        $branches = [
            'Head Office' => OfficeBranch::where('office_name', 'Head Office')->first(),
            'Home Branch' => OfficeBranch::where('office_name', 'Home Branch')->first(),
            'Nepalgunj' => OfficeBranch::where('office_name', 'Nepalgunj')->first(),
            'Birgunj' => OfficeBranch::where('office_name', 'Birgunj')->first(),
            'Pokhara' => OfficeBranch::where('office_name', 'Pokhara')->first(),
            'Kathmandu' => OfficeBranch::where('office_name', 'Kathmandu')->first(),
        ];

        // 3. Define Dummy Users
        $usersData = [
            [
                'name' => 'Nisha Giri Puri',
                'email' => 'nisha@nps.com',
                'title' => 'Manager',
                'role_key' => 'Superadmin',
                'branch_key' => 'Head Office',
                'status' => 'Inactive',
                'avatar' => '/assets/Avatar1.svg',
            ],
            [
                'name' => 'Paityn Carder',
                'email' => 'tclark@hotmail.com',
                'title' => 'Clerk',
                'role_key' => 'Admin',
                'branch_key' => 'Home Branch',
                'status' => 'Active',
                'avatar' => '/assets/avatar2.svg',
            ],
            [
                'name' => 'Leo Septimus',
                'email' => 'cgeorge@icloud.com',
                'title' => 'Title', // As per dummy data
                'role_key' => 'Manager',
                'branch_key' => 'Nepalgunj',
                'status' => 'Active',
                'avatar' => '/assets/avatar3.svg',
            ],
            [
                'name' => 'Cooper Aminoff',
                'email' => 'khernandez@gmail.com',
                'title' => 'Title',
                'role_key' => 'Staff',
                'branch_key' => 'Birgunj',
                'status' => 'Pending',
                'avatar' => '/assets/avatar1.svg',
            ],
            [
                'name' => 'Alena Press',
                'email' => 'crobinson@yahoo.com',
                'title' => 'Editor',
                'role_key' => 'Editor',
                'branch_key' => 'Pokhara',
                'status' => 'Active',
                'avatar' => '/assets/avatar2.svg',
            ],
            [
                'name' => 'Anika Mango',
                'email' => 'nsanchez@yahoo.com',
                'title' => 'Title',
                'role_key' => 'Viewer',
                'branch_key' => 'Kathmandu',
                'status' => 'Pending',
                'avatar' => '/assets/avatar3.svg',
            ],
        ];

        foreach ($usersData as $data) {
            $role = $roles[$data['role_key']] ?? null;
            $branch = $branches[$data['branch_key']] ?? null;

            if (!$role || !$branch) {
                // Log warning or skip if role/branch missing (shouldn't happen if seeders ran)
                continue;
            }

            // Create or Update User
            $user = User::firstOrCreate(
                ['email' => $data['email']],
                [
                    'name' => $data['name'],
                    'password' => Hash::make('password'), // Default password
                    'title' => $data['title'],
                    'status' => $data['status'],
                    'avatar' => $data['avatar'],
                    'email_verified_at' => now(),
                    // Backward compatibility:
                    'role_id' => $role->role_id,
                    'office_branch_id' => $branch->office_branch_id,
                ]
            );

            // Populate user_teams pivot
            // Check if already assigned to avoid duplicates
            $exists = DB::table('user_teams')
                ->where('user_id', $user->id)
                ->where('role_id', $role->role_id)
                ->exists();

            if (!$exists) {
                DB::table('user_teams')->insert([
                    'user_id' => $user->id,
                    'role_id' => $role->role_id,
                    'office_branch_id' => $branch->office_branch_id,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }
    }
}
