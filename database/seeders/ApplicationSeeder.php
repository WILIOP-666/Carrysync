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

        $this->command->info('✅ ApplicationSeeder: Base data (Workflows, Partners, Products) seeded successfully.');
    }
}
