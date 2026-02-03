<?php

namespace Database\Seeders;

use App\Models\OfficeBranch;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class OfficeBranchSeeder extends Seeder
{
    public function run(): void
    {
        DB::table('office_branches')->insert([
            [
                'office_name' => 'Head Office Jakarta',
                'website' => 'https://company.com',
                'branch_type' => 'head_office',
                'registered_business_name' => 'PT Company Indonesia',
                'registration_number' => 'REG-001',
                'address_type' => 'business',
                'is_default' => true,
                'address' => 'Jl. Sudirman No. 1',
                'country' => 'Indonesia',
                'state' => 'DKI Jakarta',
                'city' => 'Jakarta',
                'zipcode' => '10220',
                'contact_type' => 'primary',
                'phone_number' => '+62 21 1234 5678',
                'email_type' => 'primary',
                'email_address' => 'headoffice@company.com',
            ],
            [
                'office_name' => 'Bali Branch',
                'website' => 'https://company.com/bali',
                'branch_type' => 'branch_office',
                'registered_business_name' => 'PT Company Indonesia',
                'registration_number' => 'REG-002',
                'address_type' => 'business',
                'is_default' => false,
                'address' => 'Jl. Sunset Road No. 88',
                'country' => 'Indonesia',
                'state' => 'Bali',
                'city' => 'Denpasar',
                'zipcode' => '80119',
                'contact_type' => 'branch',
                'phone_number' => '+62 361 9876 543',
                'email_type' => 'support',
                'email_address' => 'bali@company.com',
            ],
            [
                'office_name' => 'Surabaya Branch',
                'website' => 'https://company.com/surabaya',
                'branch_type' => 'branch_office',
                'registered_business_name' => 'PT Company Indonesia',
                'registration_number' => 'REG-003',
                'address_type' => 'business',
                'is_default' => false,
                'address' => 'Jl. Pemuda No. 45',
                'country' => 'Indonesia',
                'state' => 'East Java',
                'city' => 'Surabaya',
                'zipcode' => '60271',
                'contact_type' => 'branch',
                'phone_number' => '+62 31 5555 888',
                'email_type' => 'support',
                'email_address' => 'surabaya@company.com',
            ],
            [
                'office_name' => 'Bandung Branch',
                'website' => 'https://company.com/bandung',
                'branch_type' => 'branch_office',
                'registered_business_name' => 'PT Company Indonesia',
                'registration_number' => 'REG-004',
                'address_type' => 'business',
                'is_default' => false,
                'address' => 'Jl. Asia Afrika No. 20',
                'country' => 'Indonesia',
                'state' => 'West Java',
                'city' => 'Bandung',
                'zipcode' => '40111',
                'contact_type' => 'branch',
                'phone_number' => '+62 22 7777 666',
                'email_type' => 'support',
                'email_address' => 'bandung@company.com',
            ],
            [
                'office_name' => 'Medan Branch',
                'website' => 'https://company.com/medan',
                'branch_type' => 'branch_office',
                'registered_business_name' => 'PT Company Indonesia',
                'registration_number' => 'REG-005',
                'address_type' => 'business',
                'is_default' => false,
                'address' => 'Jl. Gatot Subroto No. 99',
                'country' => 'Indonesia',
                'state' => 'North Sumatra',
                'city' => 'Medan',
                'zipcode' => '20123',
                'contact_type' => 'branch',
                'phone_number' => '+62 61 4444 333',
                'email_type' => 'support',
                'email_address' => 'medan@company.com',
            ],
        ]);
    }
}
