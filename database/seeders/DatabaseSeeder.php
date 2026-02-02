<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Roles;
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
        $adminRole = Roles::firstOrCreate(
            ['role_name' => 'Super Admin'],
            ['role_name' => 'Super Admin']
        );

        $userRole = Roles::firstOrCreate(
            ['role_name' => 'User'],
            ['role_name' => 'User']
        );

        // Create Admin User
        User::firstOrCreate(
            ['email' => 'admin@gmail.com'],
            [
                'name' => 'Admin User',
                'password' => bcrypt('password'),
                'role_id' => $adminRole->role_id,
                'email_verified_at' => now(),
            ]
        );

        // Create Test User
        User::firstOrCreate(
            ['email' => 'user@gmail.com'],
            [
                'name' => 'Test User',
                'password' => bcrypt('password'),
                'role_id' => $userRole->role_id,
                'email_verified_at' => now(),
            ]
        );
    }
}
