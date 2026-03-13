<?php

namespace Database\Seeders;

use App\Models\Partner;
use App\Models\PartnerBranch;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class PartnerBranchSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Ensure we have some Partners first if they don't exist
        $partner1 = Partner::firstOrCreate(
            ['email' => 'oshc@bupa.com.au'],
            [
                'partner_name' => 'BUPA',
                'master_category_id' => 3, // Insurance
                'partner_type_id' => 26, // Insurance Provider
                'website' => 'https://www.bupa.com.au'
            ]
        );

        $partner2 = Partner::firstOrCreate(
            ['email' => 'contact@medibank.com.au'],
            [
                'partner_name' => 'Medibank',
                'master_category_id' => 3, // Insurance
                'partner_type_id' => 26,
                'website' => 'https://www.medibank.com.au'
            ]
        );

        // 2. Add Branches to these Partners
        PartnerBranch::firstOrCreate(
            ['email' => 'branchservices@aasw.asn.au'],
            [
                'branch_name' => 'AASW (Head Office)',
                'partner_id' => $partner1->partner_id,
                'country' => 'Australia',
                'city' => 'Melbourne'
            ]
        );

        PartnerBranch::firstOrCreate(
            ['email' => 'oshc.support@medibank.com.au'],
            [
                'branch_name' => 'Medibank Health Solutions',
                'partner_id' => $partner2->partner_id,
                'country' => 'Australia',
                'city' => 'Sydney'
            ]
        );

        PartnerBranch::firstOrCreate(
            ['email' => 'info@abcglobalstudy.com.au'],
            [
                'branch_name' => 'ABC Global Pty Ltd (Head Office)',
                'partner_id' => $partner1->partner_id,
                'country' => 'Australia',
                'city' => 'Brisbane'
            ]
        );
    }
}
