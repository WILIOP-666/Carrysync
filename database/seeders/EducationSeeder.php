<?php

namespace Database\Seeders;

use App\Models\Client;
use App\Models\DegreeLevel;
use App\Models\EducationBackground;
use App\Models\EnglishTestScore;
use App\Models\Institution;
use App\Models\MasterEnglishTest;
use App\Models\MasterOtherTest;
use App\Models\OtherTestScore;
use App\Models\SubjectArea;
use Illuminate\Database\Seeder;

class EducationSeeder extends Seeder
{
    /**
     * Seed data for Education module:
     * - Degree levels, institutions, subject areas
     * - Master english/other tests
     * - Sample education background + test scores
     */
    public function run(): void
    {
        $degreeLevels = [
            'School',
            'High School',
            'Certificate',
            'Diploma',
            'Advance Diploma',
            'Graduate Diploma',
            'Bachelor',
            'Master',
            'Master Research',
            'PHD',
            'Non AQF Award',
        ];

        $degreeLevelMap = [];
        foreach ($degreeLevels as $name) {
            $degreeLevelMap[$name] = DegreeLevel::firstOrCreate(['name' => $name]);
        }

        $institutions = [
            'Agriculture and Veterinary Medicine',
            'Applied and Pure Science',
            'Architecture and Construction',
            'Business and Management',
            'Computer Science and IT',
            'Creative Arts and Design',
            'Education and Training',
            'Engineering',
            'Health and Medicine',
            'Humanities',
            'Law',
            'Personal Care and Fitness',
            'Social Studies and Media',
            'Travel and Hospitality',
        ];

        $institutionMap = [];
        foreach ($institutions as $name) {
            $institutionMap[$name] = Institution::firstOrCreate(['name' => $name]);
        }

        $subjectAreas = [
            'Agriculture',
            'Farm Management',
            'Horticulture',
            'Plant and Crop Sciences',
            'Veterinary Medicine',
            'Other Agriculture and Veterinary Medicine Courses',
        ];

        $subjectAreaMap = [];
        foreach ($subjectAreas as $name) {
            $subjectAreaMap[$name] = SubjectArea::firstOrCreate(['name' => $name]);
        }

        $toefl = MasterEnglishTest::updateOrCreate(['name' => 'TOEFL']);
        MasterEnglishTest::updateOrCreate(['name' => 'IELTS']);
        MasterEnglishTest::updateOrCreate(['name' => 'PTE']);

        $sat1 = MasterOtherTest::updateOrCreate(['name' => 'SAT I']);
        MasterOtherTest::updateOrCreate(['name' => 'SAT II']);
        MasterOtherTest::updateOrCreate(['name' => 'GRE']);
        MasterOtherTest::updateOrCreate(['name' => 'GMAT']);

        $client = Client::where('email', 'leo.septimus@example.com')->first();
        if (!$client) {
            return;
        }

        EducationBackground::firstOrCreate(
            [
                'client_id' => $client->client_id,
                'degree_title' => 'Bachelor',
            ],
            [
                'degree_level_id' => $degreeLevelMap['Bachelor']->id,
                'institution_id' => $institutionMap['Creative Arts and Design']->id,
                'subject_area_id' => $subjectAreaMap['Farm Management']->id,
                'course_start' => '2019-01-25',
                'course_end' => '2022-01-25',
                'academic_score' => 90,
            ]
        );

        EnglishTestScore::updateOrCreate(
            [
                'client_id' => $client->client_id,
                'english_test_id' => $toefl->id,
            ],
            [
                'listening' => 90,
                'reading' => 90,
                'writing' => 90,
                'speaking' => 90,
                'overall_score' => 90.0,
            ]
        );

        OtherTestScore::updateOrCreate(
            [
                'client_id' => $client->client_id,
                'other_test_id' => $sat1->id,
            ],
            ['score' => 80]
        );
    }
}
