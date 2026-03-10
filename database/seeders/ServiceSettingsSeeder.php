<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\MasterCategory;
use App\Models\ProductType;
use App\Models\PartnerType;
use App\Models\DiscontinueReason;

class ServiceSettingsSeeder extends Seeder
{
    public function run(): void
    {
        // 1. DATA PRODUCT & PARTNER TYPE
        // Education (Inactive), rest is Active
        $serviceData = [
            ['category' => 'Education', 'type' => 'Course', 'is_active' => false],
            ['category' => 'Visa & Immigration', 'type' => 'Short Course', 'is_active' => true],
            ['category' => 'Insurance', 'type' => 'Courses', 'is_active' => true],
            ['category' => 'Short Classes', 'type' => 'Product Name', 'is_active' => true]
        ];

        foreach ($serviceData as $item) {
            $masterCat = MasterCategory::where('category', $item['category'])->first();

            if ($masterCat) {
                ProductType::updateOrCreate(
                    [
                        'master_category_id' => $masterCat->master_category_id,
                        'type' => $item['type']
                    ],
                    [
                        'is_active' => $item['is_active']
                    ]
                );

                PartnerType::updateOrCreate(
                    [
                        'master_category_id' => $masterCat->master_category_id,
                        'type' => $item['type']
                    ],
                    [
                        'is_active' => $item['is_active']
                    ]
                );
            }
        }

        // 2. DATA DISCONTINUE REASONS
        $discontinueData = [
            'Change of Application',
            'Error by Team Member',
            'Financial Difficulties',
            'Loss of competitor',
            'Other Reasons'
        ];

        foreach ($discontinueData as $reasonName) {
            DiscontinueReason::updateOrCreate(
                ['reason_name' => $reasonName],
                ['is_active' => true]
            );
        }
    }
}
