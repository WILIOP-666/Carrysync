<?php

namespace Database\Seeders;

use App\Models\Client;
use App\Models\DegreeLevel;
use App\Models\EducationBackground;
use App\Models\EnglishTestScore;
use App\Models\MasterEnglishTest;
use App\Models\MasterOtherTest;
use App\Models\OtherTestScore;
use App\Models\Subject;
use App\Models\SubjectArea;
use App\Models\ScoreType;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class EducationSeeder extends Seeder
{
    /**
     * Seed data for Education module:
     * - Degree levels, subject areas, subjects
     * - Master english/other tests
     * - Sample education background + test scores
     */
    public function run(): void
    {
        DB::table('education_backgrounds')->delete();
        DB::table('subjects')->delete();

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

        $subjectAreas = [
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

        $subjectAreaMap = [];
        foreach ($subjectAreas as $name) {
            $subjectAreaMap[$name] = SubjectArea::firstOrCreate(['name' => $name]);
        }

        $subjectsByArea = [
            'Agriculture and Veterinary Medicine' => [
                'Agriculture',
                'Farm Management',
                'Horticulture',
                'Plant and Crop Sciences',
                'Veterinary Medicine',
                'Other Agriculture and Veterinary Medicine Courses',
            ],
            'Applied and Pure Science' => [
                'Astronomy',
                'Biology',
                'Biomedical Science',
                'Chemistry',
                'Earth Sciences',
                'Environtmental Sciences',
                'Food Science and Technology',
                'General Sciences',
                'Life Sciences',
                'Material Sciences',
                'Mathematics',
                'Physical Geography',
                'Physics',
                'Sports Science',
                'Other Applied and Pure Science Courses',
            ],
            'Architecture and Construction' => [
                'Architecture',
                'Built Environtment',
                'Construction',
                'Maintenance Services',
                'Planning',
                'Property Management',
                'Surveying',
                'Other Architecture and Construction Courses',
            ],
            'Business and Management' => [
                'Accounting',
                'Business Studies',
                'E-Commerce',
                'Enterpreneurship',
                'Finance',
                'Human Resource Management',
                'Management',
                'Marketing',
                'MBA',
                'Office Administration',
                'Quality Management',
                'Retail',
                'Transportation and Logistic',
                'Other Business and Management Courses',
            ],
            'Computer Science and IT' => [
                'Computer Science',
                'Computing',
                'Computer Information System',
                'IT',
                'Multimedia',
                'Software',
                'Other Computer Science and IT Courses',
            ],
            'Creative Arts and Design' => [
                'Art',
                'Art Administration',
                'Craft',
                'Dance',
                'Fashion and Textile Design',
                'Graphic Design',
                'Industrial Design',
                'Interior Design',
                'Music',
                'Non-industrial Design',
                'Theatre and Drama Studies',
                'Other Creative Arts and Design Courses',
            ],
            'Education and Training' => [
                'Adult Education',
                'CPD',
                'Career Advice',
                'Childhood Education',
                'Coaching',
                'Education Learning',
                'Education Management',
                'Education Research',
                'Educational Psychology',
                'Pedagogy',
                'Special Education',
                'Specialised Teaching',
                'Teacher Trainig PGCE',
                'Other Education and Training Courses',
            ],
            'Engineering' => [
                'Aerospace Engineering',
                'Biomedical Engineering',
                'Chemical and Materials Engineering',
                'Civil Engineering',
                'Electical Engineering',
                'Electronic Engineering',
                'Environmental Engineering',
                'General Engineering and Technology',
                'Manufacturing and Production',
                'Marine Engineering',
                'Mechanical Engineering',
                'Metallurgy',
                'Mining and Oil & Gas Operations',
                'Power and Energy Engineering',
                'Quality Control',
                'Structural Engineering',
                'Telecommunications',
                'Vehicle Engineering',
                'Other Engineering Courses',
            ],
            'Health and Medicine' => [
                'Complementary Health',
                'Counselling',
                'Dentistry',
                'Health Studies',
                'Health and Safety',
                'Medicine',
                'Midwifery',
                'Nursing',
                'Nutrition and Health',
                'Ophthalmology',
                'Pharmacology',
                'Physiology',
                'Physiotherapy',
                'Psychology',
                'Public Health',
                'Other Health and Medicine Courses',
            ],
            'Humanities' => [
                'Archaeology',
                'Classics',
                'Cultural Studies',
                'English Studies',
                'General Studies',
                'History',
                'Languages',
                'Literature',
                'Museum Studies',
                'Philosophy',
                'Regional Studies',
                'Religious Studies',
                'Other Humanities Courses',
            ],
            'Law' => [
                'Civil Law',
                'Criminal Law',
                'International Law',
                'Legal Advice',
                'Legal Studies',
                'Public Law',
                'Other Law Courses',
            ],
            'Personal Care and Fitness' => [
                'Aromatherapy',
                'Beauty Therapy',
                'Hairdressing',
                'Health and Fitness',
                'Massage',
                'Reflexology',
                'Therapeutic',
                'Other Personal Care and Fitness Courses',
            ],
            'Social Studies and Media' => [
                'Anthropology',
                'Economics',
                'Environmental Management',
                'Film & Television',
                'Human Geography',
                'International Development',
                'International Relations',
                'Journalism',
                'Library Studies',
                'Linguistics',
                'Media',
                'Photography',
                'Politics',
                'Public Administrations',
                'Social Sciences',
                'Social Work',
                'Sociology',
                'Writing',
                'Other Social Studies and Media Courses',
            ],
            'Travel and Hospitality' => [
                'Aviation',
                'Catering',
                'Food and Drink Production',
                'Hospitality',
                'Hotel Management',
                'Leisure Management',
                'Travel and Tourism',
                'Other Travel and Hospitality Courses',
            ],
        ];

        foreach ($subjectAreaMap as $areaName => $area) {
            $subjects = $subjectsByArea[$areaName] ?? ['General'];
            foreach ($subjects as $subjectName) {
                Subject::firstOrCreate([
                    'subject_area_id' => $area->id,
                    'name' => $subjectName,
                ]);
            }
        }

        ScoreType::firstOrCreate(['name' => 'Percentage']);
        ScoreType::firstOrCreate(['name' => 'GPA']);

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
                'institution' => 'Interlace Sample University',
                'subject_area_id' => $subjectAreaMap['Agriculture and Veterinary Medicine']->id,
                'subject_id' => Subject::where('name', 'Farm Management')->value('id'),
                'course_start' => '2019-01-25',
                'course_end' => '2022-01-25',
                'academic_score' => 90,
                'score_type_id' => ScoreType::where('name', 'Percentage')->value('id'),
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
