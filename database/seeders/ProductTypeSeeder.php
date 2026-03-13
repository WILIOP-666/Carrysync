<?php

namespace Database\Seeders;

use App\Models\ProductType;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ProductTypeSeeder extends Seeder
{
    public function run(): void
    {
        $data = [
            ['type' => 'Course', 'master_category_id' => 1],
            ['type' => 'Short Course', 'master_category_id' => 1],
            ['type' => 'Higher Education Course', 'master_category_id' => 1],
            ['type' => 'VET Course', 'master_category_id' => 1],
            ['type' => 'Degree', 'master_category_id' => 1],
            ['type' => 'Foundation Course', 'master_category_id' => 1],
            ['type' => 'Immigration', 'master_category_id' => 2],
            ['type' => 'Visa Subclass', 'master_category_id' => 2],
            ['type' => 'Skill Occupation List', 'master_category_id' => 2],
            ['type' => 'Insurance Policy', 'master_category_id' => 3],
            ['type' => 'Life Insurance', 'master_category_id' => 3],
            ['type' => 'Health Insurance', 'master_category_id' => 3],
            ['type' => 'Personal Insurance', 'master_category_id' => 3],
            ['type' => 'Property Insurance', 'master_category_id' => 3],
            ['type' => 'Marine Insurance', 'master_category_id' => 3],
            ['type' => 'Fire Insurance', 'master_category_id' => 3],
            ['type' => 'Liability Insurance', 'master_category_id' => 3],
            ['type' => 'Automobile Insurance', 'master_category_id' => 3],
            ['type' => 'Hotel', 'master_category_id' => 4],
            ['type' => 'Hostel', 'master_category_id' => 4],
            ['type' => 'Apartement', 'master_category_id' =>4],
            ['type' => 'HomeStay', 'master_category_id' => 4],
            ['type' => 'Rental Term', 'master_category_id' => 4],
            ['type' => 'Student Accomodation', 'master_category_id' => 4],
            ['type' => 'Skill Assessment', 'master_category_id' => 6],
            ['type' => 'Class Option', 'master_category_id' => 6],
            ['type' => 'Internal Class', 'master_category_id' => 6],
            ['type' => 'English Class', 'master_category_id' => 6],
            ['type' => 'Internal Service', 'master_category_id' => 13],
            ['type' => 'External Service', 'master_category_id' => 13],

        ];

        foreach ($data as $item) {
            DB::table('product_types')->updateOrInsert(
                [
                    'type'               => $item['type'],
                    'master_category_id' => $item['master_category_id']
                ]
            );
        }
    }
}
