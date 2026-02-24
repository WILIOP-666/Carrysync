<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Client;
use App\Models\Application;
use App\Models\OfficeBranch;
use App\Models\User;
use App\Models\Workflow;
use App\Models\Partner;
use App\Models\Product;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class ClientSeeder extends Seeder
{
    /**
     * Seed 20 clients with their applications.
     */
    public function run(): void
    {
        $branch = OfficeBranch::where('is_default', true)->first() ?: OfficeBranch::first();
        $admin = User::where('email', 'admin@gmail.com')->first() ?: User::first();

        if (!$branch || !$admin) {
            $this->command->error('❌ Please run OfficeBranchSeeder and create an admin user first.');
            return;
        }

        $workflows = Workflow::all();
        $partners = Partner::all();
        $products = Product::all();

        if ($workflows->isEmpty() || $partners->isEmpty() || $products->isEmpty()) {
            $this->command->error('❌ Please run ApplicationSeeder first to seed Workflows, Partners, and Products.');
            return;
        }

        $firstNames = ['Aisha', 'James', 'Priya', 'Carlos', 'Sophie', 'Leo', 'Benjamin', 'Chloe', 'Daniel', 'Emily', 'Fahad', 'Grace', 'Hiroshi', 'Isabella', 'Javier', 'Kiara', 'Liam', 'Mia', 'Noah', 'Olivia'];
        $lastNames = ['Rahman', 'Thornton', 'Sharma', 'Mendez', 'Laurent', 'Septimus', 'Walker', 'Chen', 'Smith', 'Jones', 'Bakri', 'Miller', 'Tanaka', 'Rossi', 'Silva', 'Kim', 'Brown', 'Davis', 'Wilson', 'Taylor'];

        $statuses = ['in_progress', 'at_halt', 'completed', 'discontinued'];

        for ($i = 0; $i < 20; $i++) {
            $firstName = $firstNames[$i % count($firstNames)];
            $lastName = $lastNames[$i % count($lastNames)];
            $name = $firstName . ' ' . $lastName;
            $email = strtolower($firstName . '.' . $lastName . $i . '@example.com');

            $client = Client::firstOrCreate(
                ['email' => $email],
                [
                    'name' => $name,
                    'dob' => Carbon::now()->subYears(rand(18, 40))->format('Y-m-d'),
                    'rating' => rand(3, 5),
                    'assignee_id' => $admin->id,
                    'office_branch_id' => $branch->office_branch_id,
                    'added_from' => 'Seeder',
                ]
            );

            // Seed 1-3 applications for each client
            $appCount = rand(1, 3);
            for ($j = 0; $j < $appCount; $j++) {
                $workflow = $workflows->random();
                $partner = $partners->random();
                // Filter products by partner if possible, otherwise just pick random
                $partnerProducts = $products->where('partner_id', $partner->partner_id);
                $product = $partnerProducts->isNotEmpty() ? $partnerProducts->random() : $products->random();

                Application::firstOrCreate(
                    [
                        'client_id' => $client->client_id,
                        'workflow_id' => $workflow->workflow_id,
                        'product_id' => $product->product_id,
                    ],
                    [
                        'application_name' => $name . ' – ' . $product->name,
                        'partner_id' => $partner->partner_id,
                        'sales_forecast' => rand(5000, 150000),
                        'status' => $statuses[array_rand($statuses)],
                        'started_date' => Carbon::now()->subMonths(rand(1, 24))->format('Y-m-d'),
                    ]
                );
            }
        }

        $this->command->info('✅ ClientSeeder: 20 clients and their applications seeded successfully.');
    }
}
