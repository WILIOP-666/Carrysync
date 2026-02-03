<?php

namespace Database\Seeders;

use App\Models\MasterCategory;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class MasterCategorySeeder extends Seeder
{
    public function run(): void
    {
        

        DB::table('master_categorys')->insert([
            ['category' => 'Education', ],
            ['category' => 'Visa & Immigration', ],
            ['category' => 'Insurance', ],
            ['category' => 'Accommodation', ],
            ['category' => 'Short Classes', ],
            ['category' => 'Skill Assessment', ],
            ['category' => 'Tours & Travel', ],
            ['category' => 'Tax & Accounting', ],
            ['category' => 'Professional Year', ],
            ['category' => 'Legal & Court', ],
            ['category' => 'RPL Assessment', ],
            ['category' => 'Nomination', ],
            ['category' => 'Other Services', ],
        ]);
    }
}
