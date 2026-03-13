<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\TagsType;
use App\Models\TagsItem;
use Illuminate\Support\Facades\DB;

class TagsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Peta Warna Lama (Controller) -> Warna Baru (Database ENUM)
        // Black/Dark:  '#1e293b' -> '#101828'
        // Purple:      '#6366f1' -> '#6363AE'
        // Orange:      '#f59e0b' -> '#F79009'
        // Green:       '#22c55e' -> '#079455'
        // Red:         '#ef4444' -> '#FF452C'

        $data = [
            'Priority' => [
                ['name' => 'Low',       'color' => '#101828'], // Black
                ['name' => 'Medium',    'color' => '#6363AE'], // Purple
                ['name' => 'High',      'color' => '#F79009'], // Orange
                ['name' => 'Urgent',    'color' => '#FF452C'], // Red
            ],
            'Status' => [
                ['name' => 'In Progress', 'color' => '#101828'], // Black
                ['name' => 'Completed',   'color' => '#079455'], // Green
                ['name' => 'In Review',   'color' => '#6363AE'], // Purple
                ['name' => 'To Do',       'color' => '#F79009'], // Orange
                ['name' => 'Cancelled',   'color' => '#FF452C'], // Red
            ],
            'Branches' => [
                ['name' => 'Australia', 'color' => '#101828'], // Black
                ['name' => 'Birgunj',   'color' => '#6363AE'], // Purple
                ['name' => 'Kathmandu', 'color' => '#F79009'], // Orange
                ['name' => 'Pokhara',   'color' => '#FF452C'], // Red
            ],
            'Roles' => [
                ['name' => 'Super Admin', 'color' => '#101828'], // Black
                ['name' => 'Admin',       'color' => '#6363AE'], // Purple
                ['name' => 'Staff',       'color' => '#6363AE'], // Purple
                ['name' => 'Manager',     'color' => '#FF452C'], // Red
                ['name' => 'Editor',      'color' => '#FF452C'], // Red
            ],
        ];

        DB::transaction(function () use ($data) {
            foreach ($data as $typeName => $items) {
                // 1. Create Type (Group)
                $type = TagsType::firstOrCreate([
                    'tags_type_name' => $typeName
                ]);

                // 2. Create Items for that Type
                foreach ($items as $item) {
                    TagsItem::updateOrCreate(
                        [
                            'tags_types_id' => $type->id,
                            'tags_item_name' => $item['name']
                        ],
                        [
                            'item_color' => $item['color'],
                            'status' => true, // Default Active
                        ]
                    );
                }
            }
        });
    }
}
