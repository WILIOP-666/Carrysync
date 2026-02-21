<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use App\Models\Application;
use App\Models\Client;
use App\Models\Partner;
use App\Models\Product;
use App\Models\Workflow;
use App\Models\OfficeBranch;
use App\Models\User;

class ApplicationSeeder extends Seeder
{
    /**
     * Seed applications with all dependent data.
     *
     * Dependency order:
     *   1. Workflows
     *   2. Partners  (need master_category + partner_type)
     *   3. Products  (need partner + product_type)
     *   4. Clients   (need office_branch + assignee)
     *   5. Applications (need workflow + partner + product + client)
     */
    public function run(): void
    {
        // ── Prerequisites ─────────────────────────────────────────────────────
        // Must run AFTER: MasterCategorySeeder, PartnerTypeSeeder,
        // ProductTypeSeeder, OfficeBranchSeeder, RoleSeeder, and admin user.
        // Use: php artisan db:seed  (full run) or run those seeders first.

        $branch  = OfficeBranch::where('is_default', true)->firstOrFail();
        $admin   = User::where('email', 'admin@gmail.com')->firstOrFail();

        $categoryId    = DB::table('master_categorys')->value('master_category_id');
        $partnerTypeId = DB::table('partner_types')->value('partner_type_id');
        $productTypeId = DB::table('product_types')->value('product_type_id');

        if (!$categoryId || !$partnerTypeId || !$productTypeId) {
            $this->command->error('❌ Run full DatabaseSeeder first: php artisan db:seed');
            return;
        }

        // ── 1. Workflows ──────────────────────────────────────────────────────
        $workflows = [
            'Visa Service'         => Workflow::firstOrCreate(
                ['workflow_name' => 'Visa Service'],
                ['accessible_to' => 'all_offices', 'is_active' => true]
            ),
            'Australian Education' => Workflow::firstOrCreate(
                ['workflow_name' => 'Australian Education'],
                ['accessible_to' => 'all_offices', 'is_active' => true]
            ),
            'Insurance Service'    => Workflow::firstOrCreate(
                ['workflow_name' => 'Insurance Service'],
                ['accessible_to' => 'all_offices', 'is_active' => true]
            ),
            'US Service'           => Workflow::firstOrCreate(
                ['workflow_name' => 'US Service'],
                ['accessible_to' => 'all_offices', 'is_active' => true]
            ),
        ];

        // ── 2. Partners ───────────────────────────────────────────────────────
        $partners = [
            'Depart. of Home Affairs' => Partner::firstOrCreate(
                ['partner_name' => 'Depart. of Home Affairs'],
                [
                    'master_category_id' => $categoryId,
                    'partner_type_id'    => $partnerTypeId,
                    'country'            => 'Australia',
                    'city'               => 'Canberra',
                ]
            ),
            'University of Melbourne' => Partner::firstOrCreate(
                ['partner_name' => 'University of Melbourne'],
                [
                    'master_category_id' => $categoryId,
                    'partner_type_id'    => $partnerTypeId,
                    'country'            => 'Australia',
                    'city'               => 'Melbourne',
                    'website'            => 'https://unimelb.edu.au',
                ]
            ),
            'UNSW Sydney'            => Partner::firstOrCreate(
                ['partner_name' => 'UNSW Sydney'],
                [
                    'master_category_id' => $categoryId,
                    'partner_type_id'    => $partnerTypeId,
                    'country'            => 'Australia',
                    'city'               => 'Sydney',
                    'website'            => 'https://unsw.edu.au',
                ]
            ),
            'Medibank Private'       => Partner::firstOrCreate(
                ['partner_name' => 'Medibank Private'],
                [
                    'master_category_id' => $categoryId,
                    'partner_type_id'    => $partnerTypeId,
                    'country'            => 'Australia',
                    'city'               => 'Melbourne',
                ]
            ),
            'US Embassy Canberra'    => Partner::firstOrCreate(
                ['partner_name' => 'US Embassy Canberra'],
                [
                    'master_category_id' => $categoryId,
                    'partner_type_id'    => $partnerTypeId,
                    'country'            => 'Australia',
                    'city'               => 'Canberra',
                ]
            ),
        ];

        // ── 3. Products ───────────────────────────────────────────────────────
        // Products belong to a partner, so we link them appropriately.
        $doha   = $partners['Depart. of Home Affairs'];
        $unimel = $partners['University of Melbourne'];
        $unsw   = $partners['UNSW Sydney'];
        $medib  = $partners['Medibank Private'];
        $usemb  = $partners['US Embassy Canberra'];

        $products = [
            'Student Visa (Subclass 500)' => Product::firstOrCreate(
                ['name' => 'Student Visa (Subclass 500)', 'partner_id' => $doha->partner_id],
                [
                    'sync'            => 'not_synced',
                    'revenue_type'    => 'revenue_from_client',
                    'product_type_id' => $productTypeId,
                    'description'     => 'Australian student visa for international students.',
                ]
            ),
            'Bachelor of Commerce'        => Product::firstOrCreate(
                ['name' => 'Bachelor of Commerce', 'partner_id' => $unimel->partner_id],
                [
                    'sync'            => 'not_synced',
                    'revenue_type'    => 'commision_from_partner',
                    'product_type_id' => $productTypeId,
                    'duration'        => '3 years',
                ]
            ),
            'Master of Engineering'       => Product::firstOrCreate(
                ['name' => 'Master of Engineering', 'partner_id' => $unsw->partner_id],
                [
                    'sync'            => 'not_synced',
                    'revenue_type'    => 'commision_from_partner',
                    'product_type_id' => $productTypeId,
                    'duration'        => '2 years',
                ]
            ),
            'OSHC Cover'                  => Product::firstOrCreate(
                ['name' => 'OSHC Cover', 'partner_id' => $medib->partner_id],
                [
                    'sync'            => 'not_synced',
                    'revenue_type'    => 'commision_from_partner',
                    'product_type_id' => $productTypeId,
                    'description'     => 'Overseas Student Health Cover.',
                ]
            ),
            'F-1 Student Visa'            => Product::firstOrCreate(
                ['name' => 'F-1 Student Visa', 'partner_id' => $usemb->partner_id],
                [
                    'sync'            => 'not_synced',
                    'revenue_type'    => 'revenue_from_client',
                    'product_type_id' => $productTypeId,
                    'description'     => 'US student visa for full-time academic studies.',
                ]
            ),
            'Bachelor of IT'              => Product::firstOrCreate(
                ['name' => 'Bachelor of IT', 'partner_id' => $unimel->partner_id],
                [
                    'sync'            => 'not_synced',
                    'revenue_type'    => 'commision_from_partner',
                    'product_type_id' => $productTypeId,
                    'duration'        => '3 years',
                ]
            ),
        ];

        // ── 4. Extra Clients ──────────────────────────────────────────────────
        $clientsData = [
            ['name' => 'Aisha Rahman',   'email' => 'aisha.rahman@example.com',   'dob' => '1998-03-12'],
            ['name' => 'James Thornton', 'email' => 'james.thornton@example.com', 'dob' => '1995-07-22'],
            ['name' => 'Priya Sharma',   'email' => 'priya.sharma@example.com',   'dob' => '2000-01-05'],
            ['name' => 'Carlos Mendez',  'email' => 'carlos.mendez@example.com',  'dob' => '1997-11-30'],
            ['name' => 'Sophie Laurent', 'email' => 'sophie.laurent@example.com', 'dob' => '1999-06-18'],
            ['name' => 'Leo Septimus',   'email' => 'leo.septimus@example.com',   'dob' => '1990-09-16'],
        ];

        $allBranches = OfficeBranch::all();
        $defaultBranch = OfficeBranch::where('is_default', true)->first();

        foreach ($clientsData as $index => $cd) {
            // Check if client already exists by email
            $existing = DB::table('clients')->where('email', $cd['email'])->first();

            if ($existing) {
                $clients[$cd['name']] = $existing;
            } else {
                // Assign to different branches for testing
                $bId = ($allBranches->count() > 0) 
                    ? $allBranches[$index % $allBranches->count()]->office_branch_id 
                    : ($defaultBranch ? $defaultBranch->office_branch_id : null);

                // Use raw insert to bypass Client::boot() which sets internal_id
                // (that column doesn't exist in the current live DB schema)
                DB::table('clients')->insert([
                    'name'             => $cd['name'],
                    'email'            => $cd['email'],
                    'dob'              => $cd['dob'],
                    'rating'           => rand(3, 5),
                    'assignee_id'      => $admin->id,
                    'office_branch_id' => $bId,
                    'created_at'       => $now,
                    'updated_at'       => $now,
                ]);

                $clients[$cd['name']] = DB::table('clients')->where('email', $cd['email'])->first();
            }
        }

        // ── 5. Applications ───────────────────────────────────────────────────
        // Uses firstOrCreate keyed on client + workflow + product to stay idempotent.
        $applicationsData = [
            [
                'client'         => 'Aisha Rahman',
                'workflow'       => 'Visa Service',
                'partner'        => 'Depart. of Home Affairs',
                'product'        => 'Student Visa (Subclass 500)',
                'sales_forecast' => 0,
                'status'         => 'in_progress',
                'started_date'   => '2023-09-24',
            ],
            [
                'client'         => 'James Thornton',
                'workflow'       => 'Visa Service',
                'partner'        => 'Depart. of Home Affairs',
                'product'        => 'Student Visa (Subclass 500)',
                'sales_forecast' => 0,
                'status'         => 'at_halt',
                'started_date'   => '2023-09-24',
            ],
            [
                'client'         => 'Priya Sharma',
                'workflow'       => 'Australian Education',
                'partner'        => 'University of Melbourne',
                'product'        => 'Bachelor of Commerce',
                'sales_forecast' => 50000,
                'status'         => 'discontinued',
                'started_date'   => '2024-01-01',
            ],
            [
                'client'         => 'Carlos Mendez',
                'workflow'       => 'Visa Service',
                'partner'        => 'Depart. of Home Affairs',
                'product'        => 'Student Visa (Subclass 500)',
                'sales_forecast' => 0,
                'status'         => 'in_progress',
                'started_date'   => '2024-03-10',
            ],
            [
                'client'         => 'Sophie Laurent',
                'workflow'       => 'Insurance Service',
                'partner'        => 'Medibank Private',
                'product'        => 'OSHC Cover',
                'sales_forecast' => 75000,
                'status'         => 'in_progress',
                'started_date'   => '2024-06-05',
            ],
            [
                'client'         => 'Leo Septimus',
                'workflow'       => 'Australian Education',
                'partner'        => 'UNSW Sydney',
                'product'        => 'Master of Engineering',
                'sales_forecast' => 120000,
                'status'         => 'at_halt',
                'started_date'   => '2024-07-12',
            ],
            [
                'client'         => 'Aisha Rahman',
                'workflow'       => 'US Service',
                'partner'        => 'US Embassy Canberra',
                'product'        => 'F-1 Student Visa',
                'sales_forecast' => 30000,
                'status'         => 'in_progress',
                'started_date'   => '2024-08-20',
            ],
            [
                'client'         => 'James Thornton',
                'workflow'       => 'Australian Education',
                'partner'        => 'University of Melbourne',
                'product'        => 'Bachelor of IT',
                'sales_forecast' => 45000,
                'status'         => 'in_progress',
                'started_date'   => '2024-09-01',
            ],
            [
                'client'         => 'Priya Sharma',
                'workflow'       => 'Visa Service',
                'partner'        => 'Depart. of Home Affairs',
                'product'        => 'Student Visa (Subclass 500)',
                'sales_forecast' => 0,
                'status'         => 'completed',
                'started_date'   => '2023-05-15',
            ],
            [
                'client'         => 'Carlos Mendez',
                'workflow'       => 'Insurance Service',
                'partner'        => 'Medibank Private',
                'product'        => 'OSHC Cover',
                'sales_forecast' => 65000,
                'status'         => 'completed',
                'started_date'   => '2023-08-10',
            ],
            [
                'client'         => 'Sophie Laurent',
                'workflow'       => 'Australian Education',
                'partner'        => 'UNSW Sydney',
                'product'        => 'Master of Engineering',
                'sales_forecast' => 110000,
                'status'         => 'discontinued',
                'started_date'   => '2023-11-20',
            ],
            [
                'client'         => 'Leo Septimus',
                'workflow'       => 'US Service',
                'partner'        => 'US Embassy Canberra',
                'product'        => 'F-1 Student Visa',
                'sales_forecast' => 25000,
                'status'         => 'in_progress',
                'started_date'   => '2025-01-15',
            ],
            [
                'client'         => 'Aisha Rahman',
                'workflow'       => 'Australian Education',
                'partner'        => 'University of Melbourne',
                'product'        => 'Bachelor of Commerce',
                'sales_forecast' => 48000,
                'status'         => 'at_halt',
                'started_date'   => '2025-02-01',
            ],
            [
                'client'         => 'James Thornton',
                'workflow'       => 'Insurance Service',
                'partner'        => 'Medibank Private',
                'product'        => 'OSHC Cover',
                'sales_forecast' => 70000,
                'status'         => 'in_progress',
                'started_date'   => '2025-03-10',
            ],
            [
                'client'         => 'Carlos Mendez',
                'workflow'       => 'Australian Education',
                'partner'        => 'University of Melbourne',
                'product'        => 'Bachelor of IT',
                'sales_forecast' => 42000,
                'status'         => 'in_progress',
                'started_date'   => '2025-04-05',
            ],
        ];

        foreach ($applicationsData as $data) {
            $client   = $clients[$data['client']];
            $workflow = $workflows[$data['workflow']];
            $partner  = $partners[$data['partner']];
            $product  = $products[$data['product']];

            Application::firstOrCreate(
                [
                    'client_id'   => $client->client_id,
                    'workflow_id' => $workflow->workflow_id,
                    'product_id'  => $product->product_id,
                ],
                [
                    'application_name' => $data['client'] . ' – ' . $data['product'],
                    'partner_id'       => $partner->partner_id,
                    'sales_forecast'   => $data['sales_forecast'],
                    'status'           => $data['status'],
                    'started_date'     => $data['started_date'],
                ]
            );
        }

        $this->command->info('✅  ApplicationSeeder: ' . count($applicationsData) . ' applications seeded.');
    }
}
