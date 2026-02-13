<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class ExpirePendingUsers extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'users:expire-pending';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Expire pending user invitations older than 12 hours';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->info('Checking for expired pending users...');
        Log::info('ExpirePendingUsers: Starting check.');

        // Find users with status 'Pending' created more than 12 hours ago
        $expiredUsers = User::where('status', 'Pending')
            ->where('created_at', '<', now()->subHours(12))
            ->get();

        if ($expiredUsers->isEmpty()) {
            $this->info('No expired users found.');
            Log::info('ExpirePendingUsers: No expired users found.');
            return;
        }

        $count = 0;
        foreach ($expiredUsers as $user) {
            $user->status = 'Expired';
            $user->save();
            $count++;
            $this->info("User {$user->email} marked as Expired.");
        }

        $this->info("Total {$count} users marked as Expired.");
        Log::info("ExpirePendingUsers: Marked {$count} users as Expired.");
    }
}
