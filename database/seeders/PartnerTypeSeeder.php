<?php

namespace Database\Seeders;

use App\Models\PartnerType;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class PartnerTypeSeeder extends Seeder
{
    public function run(): void
    {
        $now = Carbon::now();

        $data = [
            ['master_category_id'=>1, 'type' => 'Institution', 'created_at' => $now, 'updated_at' => $now],
            ['master_category_id'=>1, 'type' => 'University', 'created_at' => $now, 'updated_at' => $now],
            ['master_category_id'=>1, 'type' => 'College', 'created_at' => $now, 'updated_at' => $now],
            ['master_category_id'=>1, 'type' => 'High School', 'created_at' => $now, 'updated_at' => $now],
            ['master_category_id'=>1, 'type' => 'School', 'created_at' => $now, 'updated_at' => $now],
            ['master_category_id'=>1, 'type' => 'Campus', 'created_at' => $now, 'updated_at' => $now],
            ['master_category_id'=>1, 'type' => 'Training Center', 'created_at' => $now, 'updated_at' => $now],
            ['master_category_id'=>2, 'type' => 'Visa Office', 'created_at' => $now, 'updated_at' => $now],
            ['master_category_id'=>2, 'type' => 'Visa Department', 'created_at' => $now, 'updated_at' => $now],
            ['master_category_id'=>3, 'type' => 'Insurance Provider', 'created_at' => $now, 'updated_at' => $now],
            ['master_category_id'=>4, 'type' => 'Accommodation Provider', 'created_at' => $now, 'updated_at' => $now],
            ['master_category_id'=>5, 'type' => 'Training Center', 'created_at' => $now, 'updated_at' => $now],
            ['master_category_id'=>5, 'type' => 'Internal Instructor', 'created_at' => $now, 'updated_at' => $now],
            ['master_category_id'=>6, 'type' => 'Private', 'created_at' => $now, 'updated_at' => $now],
            ['master_category_id'=>6, 'type' => 'Government', 'created_at' => $now, 'updated_at' => $now],
            ['master_category_id'=>7, 'type' => 'Tour Provider', 'created_at' => $now, 'updated_at' => $now],
            ['master_category_id'=>7, 'type' => 'Airlines', 'created_at' => $now, 'updated_at' => $now],
            ['master_category_id'=>7, 'type' => 'Hotels', 'created_at' => $now, 'updated_at' => $now],
            ['master_category_id'=>8, 'type' => 'Tax Agent', 'created_at' => $now, 'updated_at' => $now],
            ['master_category_id'=>8, 'type' => 'CA Firm', 'created_at' => $now, 'updated_at' => $now],
            ['master_category_id'=>8, 'type' => 'CPA Firm', 'created_at' => $now, 'updated_at' => $now],
            ['master_category_id'=>8, 'type' => 'Accounting Firm', 'created_at' => $now, 'updated_at' => $now],
            ['master_category_id'=>8, 'type' => 'HP Finance Solution Pty Ltd', 'created_at' => $now, 'updated_at' => $now],
            ['master_category_id'=>9, 'type' => 'PY Provider', 'created_at' => $now, 'updated_at' => $now],
            ['master_category_id'=>10, 'type' => 'Court', 'created_at' => $now, 'updated_at' => $now],
            ['master_category_id'=>10, 'type' => 'Tribunal', 'created_at' => $now, 'updated_at' => $now],
            ['master_category_id'=>11, 'type' => 'RPL Assessment', 'created_at' => $now, 'updated_at' => $now],
            ['master_category_id'=>12, 'type' => 'Nomination', 'created_at' => $now, 'updated_at' => $now],
            ['master_category_id'=>13, 'type' => 'Services Provider', 'created_at' => $now, 'updated_at' => $now],
            ['master_category_id'=>13, 'type' => 'Internal Other Department', 'created_at' => $now, 'updated_at' => $now],
        ];

        foreach ($data as $item) {
            DB::table('partner_types')->updateOrInsert(
                [
                    'master_category_id' => $item['master_category_id'],
                    'type'               => $item['type']
                ],
                [
                    'created_at' => $item['created_at'],
                    'updated_at' => $item['updated_at']
                ]
            );
        }
    }
}
