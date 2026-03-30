<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Client;
use App\Models\OfficeBranch;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class RandomProspectSeeder extends Seeder
{
    /**
     * Seed 10 random prospects with varied data for filter testing.
     */
    public function run(): void
    {
        $branch = OfficeBranch::where('is_default', true)->first() ?: OfficeBranch::first();
        $admin = User::where('email', 'admin@gmail.com')->first() ?: User::first();
        
        // Get more users for assignee variety
        $users = User::limit(5)->get();
        
        if (!$branch) {
            $this->command->error('❌ Please run OfficeBranchSeeder first.');
            return;
        }

        if ($users->isEmpty()) {
            $this->command->error('❌ No users found. Please seed users first.');
            return;
        }

        $prospects = [
            [
                'name' => 'Michael Anderson',
                'email' => 'michael.anderson@email.com',
                'phone' => '+61 412 345 678',
                'client_portal' => 'active',
                'status' => 'new',
                'priority' => 'high',
                'rating' => 5,
                'tags' => json_encode(['VIP', 'Student', 'Urgent']),
                'added_from' => 'Website',
                'dob' => '1998-05-15',
            ],
            [
                'name' => 'Emma Thompson',
                'email' => 'emma.thompson@email.com',
                'phone' => '+61 423 456 789',
                'client_portal' => 'deactivated',
                'status' => 'in_progress',
                'priority' => 'medium',
                'rating' => 4,
                'tags' => json_encode(['Returning', 'Family']),
                'added_from' => 'Referral',
                'dob' => '1995-08-22',
            ],
            [
                'name' => 'Alexander Kim',
                'email' => 'alexander.kim@email.com',
                'phone' => '+61 434 567 890',
                'client_portal' => 'active',
                'status' => 'completed',
                'priority' => 'low',
                'rating' => 3,
                'tags' => json_encode(['Student', 'Part-time']),
                'added_from' => 'Social Media',
                'dob' => '2000-12-10',
            ],
            [
                'name' => 'Sofia Rodriguez',
                'email' => 'sofia.rodriguez@email.com',
                'phone' => '+61 445 678 901',
                'client_portal' => 'active',
                'status' => 'pending',
                'priority' => 'urgent',
                'rating' => 5,
                'tags' => json_encode(['VIP', 'Professional', 'Fast-track']),
                'added_from' => 'Agent',
                'dob' => '1992-03-28',
            ],
            [
                'name' => 'William Chen',
                'email' => 'william.chen@email.com',
                'phone' => '+61 456 789 012',
                'client_portal' => 'deactivated',
                'status' => 'at_halt',
                'priority' => 'medium',
                'rating' => 2,
                'tags' => json_encode(['On-hold', 'Documentation']),
                'added_from' => 'Walk-in',
                'dob' => '1997-07-05',
            ],
            [
                'name' => 'Olivia Martinez',
                'email' => 'olivia.martinez@email.com',
                'phone' => '+61 467 890 123',
                'client_portal' => 'active',
                'status' => 'new',
                'priority' => 'high',
                'rating' => 4,
                'tags' => json_encode(['New', 'Scholarship']),
                'added_from' => 'Education Fair',
                'dob' => '1999-11-18',
            ],
            [
                'name' => 'James Wilson',
                'email' => 'james.wilson@email.com',
                'phone' => '+61 478 901 234',
                'client_portal' => 'deactivated',
                'status' => 'discontinued',
                'priority' => 'low',
                'rating' => 3,
                'tags' => json_encode(['Cancelled', 'Refund']),
                'added_from' => 'Phone Call',
                'dob' => '1994-01-30',
            ],
            [
                'name' => 'Ava Patel',
                'email' => 'ava.patel@email.com',
                'phone' => '+61 489 012 345',
                'client_portal' => 'active',
                'status' => 'in_progress',
                'priority' => 'medium',
                'rating' => 5,
                'tags' => json_encode(['Professional', 'MBA', 'VIP']),
                'added_from' => 'LinkedIn',
                'dob' => '1991-06-12',
            ],
            [
                'name' => 'Noah Brown',
                'email' => 'noah.brown@email.com',
                'phone' => '+61 490 123 456',
                'client_portal' => 'active',
                'status' => 'pending',
                'priority' => 'high',
                'rating' => 4,
                'tags' => json_encode(['Student', 'Engineering']),
                'added_from' => 'Website',
                'dob' => '1996-09-25',
            ],
            [
                'name' => 'Isabella Lee',
                'email' => 'isabella.lee@email.com',
                'phone' => '+61 401 234 567',
                'client_portal' => 'deactivated',
                'status' => 'new',
                'priority' => 'urgent',
                'rating' => 5,
                'tags' => json_encode(['VIP', 'Medical', 'Priority']),
                'added_from' => 'Referral',
                'dob' => '1993-04-08',
            ],
        ];

        $count = 0;
        foreach ($prospects as $prospect) {
            $assignee = $users->random();
            
            $client = Client::firstOrCreate(
                ['email' => $prospect['email']],
                array_merge($prospect, [
                    'assignee_id' => $assignee->id,
                    'office_branch_id' => $branch->office_branch_id,
                    'notes' => 'Auto-seeded prospect for filter testing - ' . date('Y-m-d H:i:s'),
                ])
            );
            
            if ($client->wasRecentlyCreated) {
                $count++;
                $this->command->info("✅ Created prospect: {$prospect['name']} (Portal: {$prospect['client_portal']}, Status: {$prospect['status']})");
            } else {
                $this->command->warn("⚠️  Prospect already exists: {$prospect['name']}");
            }
        }

        $this->command->info("✅ RandomProspectSeeder: {$count} new prospects seeded successfully.");
    }
}
