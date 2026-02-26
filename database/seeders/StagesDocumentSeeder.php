<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Workflow;
use App\Models\WorkflowStages;
use App\Models\StagesDocument;
use App\Models\DocumentType;
use App\Models\User;

class StagesDocumentSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * Seeds WorkflowStages and StagesDocuments for the 4 core workflows:
     *   - Visa Service
     *   - Australian Education
     *   - Insurance Service
     *   - US Service
     *
     * Dependencies: ApplicationSeeder must run first (creates Workflow records).
     */
    public function run(): void
    {
        // ── 0. Resolve admin user ─────────────────────────────────────────────
        $admin = User::where('email', 'admin@gmail.com')->first();
        if (! $admin) {
            $this->command->error('❌ Admin user not found. Run DatabaseSeeder first.');
            return;
        }

        // ── 1. Ensure DocumentTypes exist ────────────────────────────────────
        $docTypes = $this->seedDocumentTypes($admin->id);

        // ── 2. Seed stages & documents per workflow ───────────────────────────
        $this->seedVisaServiceWorkflow($docTypes);
        $this->seedAustralianEducationWorkflow($docTypes);
        $this->seedInsuranceServiceWorkflow($docTypes);
        $this->seedUSServiceWorkflow($docTypes);

        $this->command->info('✅ StagesDocumentSeeder: Completed successfully.');
    }

    // ─────────────────────────────────────────────────────────────────────────
    // DOCUMENT TYPES
    // ─────────────────────────────────────────────────────────────────────────

    private function seedDocumentTypes(int $userId): array
    {
        $types = [
            'Passport',
            'Birth Certificate',
            'Academic Transcript',
            'English Test Result',
            'Bank Statement',
            'Offer Letter',
            'Visa Grant Letter',
            'Health Insurance Certificate',
            'Police Clearance Certificate',
            'Medical Certificate',
            'Sponsor Letter',
            'Enrollment Confirmation',
            'OSHC Policy Document',
            'DS-160 Form',
            'SEVIS Fee Receipt',
            'I-20 Form',
            'Financial Evidence',
            'Reference Letter',
        ];

        $result = [];
        foreach ($types as $typeName) {
            $docType = DocumentType::firstOrCreate(
                ['document_name' => $typeName],
                ['status' => 'active', 'user_id' => $userId]
            );
            $result[$typeName] = $docType;
        }

        return $result;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // VISA SERVICE
    // ─────────────────────────────────────────────────────────────────────────

    private function seedVisaServiceWorkflow(array $docTypes): void
    {
        $workflow = Workflow::where('workflow_name', 'Visa Service')->first();
        if (! $workflow) {
            $this->command->warn('⚠️  Workflow "Visa Service" not found. Skipping.');
            return;
        }

        $stages = [
            [
                'stages_name'       => 'Initial Assessment',
                'stage_order'       => 1,
                'stage_description' => 'Collect and assess client documents before visa lodgement.',
                'is_win_stage'      => false,
                'documents'         => [
                    ['document_name' => 'Passport',                    'description' => 'Valid passport (min. 6 months validity)', 'mandatory' => true,  'allow_client' => true],
                    ['document_name' => 'Birth Certificate',           'description' => 'Official birth certificate',              'mandatory' => true,  'allow_client' => true],
                    ['document_name' => 'Bank Statement',              'description' => 'Bank statements for the last 3 months',   'mandatory' => true,  'allow_client' => true],
                    ['document_name' => 'Police Clearance Certificate','description' => 'Police clearance from home country',      'mandatory' => false, 'allow_client' => true],
                ],
            ],
            [
                'stages_name'       => 'Document Preparation',
                'stage_order'       => 2,
                'stage_description' => 'Prepare and compile all supporting documents for visa application.',
                'is_win_stage'      => false,
                'documents'         => [
                    ['document_name' => 'English Test Result', 'description' => 'IELTS / TOEFL / PTE result (min. 2 years old)', 'mandatory' => true,  'allow_client' => true],
                    ['document_name' => 'Medical Certificate', 'description' => 'Health examination from approved panel clinic', 'mandatory' => true,  'allow_client' => false],
                    ['document_name' => 'Sponsor Letter',      'description' => 'Sponsor financial support letter if applicable','mandatory' => false, 'allow_client' => true],
                ],
            ],
            [
                'stages_name'       => 'Visa Lodgement',
                'stage_order'       => 3,
                'stage_description' => 'Submit visa application to the relevant authority.',
                'is_win_stage'      => false,
                'documents'         => [
                    ['document_name' => 'Offer Letter',    'description' => 'Conditional or unconditional offer letter from institution', 'mandatory' => true,  'allow_client' => false],
                    ['document_name' => 'Financial Evidence','description' => 'Proof of sufficient funds for stay',                      'mandatory' => true,  'allow_client' => true],
                ],
            ],
            [
                'stages_name'       => 'Visa Granted',
                'stage_order'       => 4,
                'stage_description' => 'Visa has been granted by the authority.',
                'is_win_stage'      => true,
                'documents'         => [
                    ['document_name' => 'Visa Grant Letter', 'description' => 'Official visa grant notification letter', 'mandatory' => true, 'allow_client' => false],
                ],
            ],
        ];

        $this->createStagesWithDocuments($workflow, $stages, $docTypes);
        $this->command->info('  → Visa Service: seeded.');
    }

    // ─────────────────────────────────────────────────────────────────────────
    // AUSTRALIAN EDUCATION
    // ─────────────────────────────────────────────────────────────────────────

    private function seedAustralianEducationWorkflow(array $docTypes): void
    {
        $workflow = Workflow::where('workflow_name', 'Australian Education')->first();
        if (! $workflow) {
            $this->command->warn('⚠️  Workflow "Australian Education" not found. Skipping.');
            return;
        }

        $stages = [
            [
                'stages_name'       => 'Pre-Application',
                'stage_order'       => 1,
                'stage_description' => 'Evaluate client eligibility and identify suitable institutions.',
                'is_win_stage'      => false,
                'documents'         => [
                    ['document_name' => 'Passport',            'description' => 'Valid passport copy',                                  'mandatory' => true,  'allow_client' => true],
                    ['document_name' => 'Academic Transcript', 'description' => 'Certified academic records from previous institution',  'mandatory' => true,  'allow_client' => true],
                    ['document_name' => 'English Test Result', 'description' => 'Accepted English proficiency test result',             'mandatory' => true,  'allow_client' => true],
                ],
            ],
            [
                'stages_name'       => 'Application Submission',
                'stage_order'       => 2,
                'stage_description' => 'Submit applications to chosen Australian institutions.',
                'is_win_stage'      => false,
                'documents'         => [
                    ['document_name' => 'Reference Letter',    'description' => 'Academic or professional reference letters', 'mandatory' => false, 'allow_client' => true],
                    ['document_name' => 'Bank Statement',      'description' => 'Financial proof for tuition and living costs','mandatory' => true, 'allow_client' => true],
                ],
            ],
            [
                'stages_name'       => 'Offer Received',
                'stage_order'       => 3,
                'stage_description' => 'Institution has issued a conditional or unconditional offer.',
                'is_win_stage'      => false,
                'documents'         => [
                    ['document_name' => 'Offer Letter',        'description' => 'Offer letter from the Australian institution',    'mandatory' => true, 'allow_client' => false],
                ],
            ],
            [
                'stages_name'       => 'Enrollment Confirmed',
                'stage_order'       => 4,
                'stage_description' => 'Client has accepted the offer and enrollment is confirmed.',
                'is_win_stage'      => false,
                'documents'         => [
                    ['document_name' => 'Enrollment Confirmation', 'description' => 'Official enrollment/CoE from institution', 'mandatory' => true,  'allow_client' => false],
                    ['document_name' => 'OSHC Policy Document',    'description' => 'Overseas Student Health Cover policy',     'mandatory' => true,  'allow_client' => false],
                ],
            ],
            [
                'stages_name'       => 'Enrolled',
                'stage_order'       => 5,
                'stage_description' => 'Student is currently enrolled and studying in Australia.',
                'is_win_stage'      => true,
                'documents'         => [
                    ['document_name' => 'Visa Grant Letter', 'description' => 'Student visa grant confirmation', 'mandatory' => true, 'allow_client' => false],
                ],
            ],
        ];

        $this->createStagesWithDocuments($workflow, $stages, $docTypes);
        $this->command->info('  → Australian Education: seeded.');
    }

    // ─────────────────────────────────────────────────────────────────────────
    // INSURANCE SERVICE
    // ─────────────────────────────────────────────────────────────────────────

    private function seedInsuranceServiceWorkflow(array $docTypes): void
    {
        $workflow = Workflow::where('workflow_name', 'Insurance Service')->first();
        if (! $workflow) {
            $this->command->warn('⚠️  Workflow "Insurance Service" not found. Skipping.');
            return;
        }

        $stages = [
            [
                'stages_name'       => 'Client Information Gathering',
                'stage_order'       => 1,
                'stage_description' => 'Collect client details for insurance quote.',
                'is_win_stage'      => false,
                'documents'         => [
                    ['document_name' => 'Passport',            'description' => 'Passport copy for identity verification', 'mandatory' => true,  'allow_client' => true],
                    ['document_name' => 'Enrollment Confirmation','description' => 'CoE or enrollment proof from institution','mandatory' => true,'allow_client' => true],
                ],
            ],
            [
                'stages_name'       => 'Quote & Selection',
                'stage_order'       => 2,
                'stage_description' => 'Present insurance options and confirm client selection.',
                'is_win_stage'      => false,
                'documents'         => [
                    ['document_name' => 'Offer Letter', 'description' => 'Offer letter to confirm study period and coverage dates', 'mandatory' => false, 'allow_client' => true],
                ],
            ],
            [
                'stages_name'       => 'Policy Issued',
                'stage_order'       => 3,
                'stage_description' => 'Insurance policy has been issued to the client.',
                'is_win_stage'      => true,
                'documents'         => [
                    ['document_name' => 'Health Insurance Certificate', 'description' => 'Issued health insurance certificate / OSHC', 'mandatory' => true,  'allow_client' => false],
                    ['document_name' => 'OSHC Policy Document',        'description' => 'Full OSHC policy document',                  'mandatory' => true,  'allow_client' => false],
                ],
            ],
        ];

        $this->createStagesWithDocuments($workflow, $stages, $docTypes);
        $this->command->info('  → Insurance Service: seeded.');
    }

    // ─────────────────────────────────────────────────────────────────────────
    // US SERVICE
    // ─────────────────────────────────────────────────────────────────────────

    private function seedUSServiceWorkflow(array $docTypes): void
    {
        $workflow = Workflow::where('workflow_name', 'US Service')->first();
        if (! $workflow) {
            $this->command->warn('⚠️  Workflow "US Service" not found. Skipping.');
            return;
        }

        $stages = [
            [
                'stages_name'       => 'Initial Consultation',
                'stage_order'       => 1,
                'stage_description' => 'Assess client profile and confirm US study/visa eligibility.',
                'is_win_stage'      => false,
                'documents'         => [
                    ['document_name' => 'Passport',            'description' => 'Valid passport (min. 6 months validity)',    'mandatory' => true, 'allow_client' => true],
                    ['document_name' => 'Academic Transcript', 'description' => 'Certified transcripts from previous study',  'mandatory' => true, 'allow_client' => true],
                    ['document_name' => 'English Test Result', 'description' => 'TOEFL / IELTS / Duolingo score',             'mandatory' => true, 'allow_client' => true],
                ],
            ],
            [
                'stages_name'       => 'University Application',
                'stage_order'       => 2,
                'stage_description' => 'Submit applications to selected US universities.',
                'is_win_stage'      => false,
                'documents'         => [
                    ['document_name' => 'Reference Letter',  'description' => 'Letters of recommendation',            'mandatory' => true,  'allow_client' => true],
                    ['document_name' => 'Bank Statement',    'description' => 'Proof of financial capability',        'mandatory' => true,  'allow_client' => true],
                    ['document_name' => 'Financial Evidence','description' => 'Sponsor or self-funding evidence',     'mandatory' => false, 'allow_client' => true],
                ],
            ],
            [
                'stages_name'       => 'I-20 & SEVIS',
                'stage_order'       => 3,
                'stage_description' => 'Obtain I-20 from accepted institution and pay SEVIS fee.',
                'is_win_stage'      => false,
                'documents'         => [
                    ['document_name' => 'Offer Letter',      'description' => 'Acceptance/offer letter from US university', 'mandatory' => true, 'allow_client' => false],
                    ['document_name' => 'I-20 Form',         'description' => 'Form I-20 issued by the institution',        'mandatory' => true, 'allow_client' => false],
                    ['document_name' => 'SEVIS Fee Receipt', 'description' => 'Proof of SEVIS I-901 fee payment',           'mandatory' => true, 'allow_client' => true],
                ],
            ],
            [
                'stages_name'       => 'Visa Interview',
                'stage_order'       => 4,
                'stage_description' => 'Client attends F-1 visa interview at the US Embassy/Consulate.',
                'is_win_stage'      => false,
                'documents'         => [
                    ['document_name' => 'DS-160 Form',       'description' => 'Completed DS-160 online nonimmigrant visa application', 'mandatory' => true, 'allow_client' => true],
                    ['document_name' => 'Bank Statement',    'description' => 'Recent bank statements for financial proof',            'mandatory' => true, 'allow_client' => true],
                    ['document_name' => 'Medical Certificate','description' => 'Health exam if required by consulate',                 'mandatory' => false,'allow_client' => true],
                ],
            ],
            [
                'stages_name'       => 'Visa Approved',
                'stage_order'       => 5,
                'stage_description' => 'F-1 visa has been approved by the US Embassy.',
                'is_win_stage'      => true,
                'documents'         => [
                    ['document_name' => 'Visa Grant Letter', 'description' => 'US visa approval stamp / grant letter', 'mandatory' => true, 'allow_client' => false],
                ],
            ],
        ];

        $this->createStagesWithDocuments($workflow, $stages, $docTypes);
        $this->command->info('  → US Service: seeded.');
    }

    // ─────────────────────────────────────────────────────────────────────────
    // HELPER
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * Create stages and their linked StagesDocument records for a workflow.
     *
     * Uses firstOrCreate on stages (by workflow_id + stages_name) so the seeder
     * is safely re-runnable without duplicating data.
     */
    private function createStagesWithDocuments(
        Workflow $workflow,
        array $stages,
        array $docTypes
    ): void {
        foreach ($stages as $stageData) {
            $stage = WorkflowStages::firstOrCreate(
                [
                    'workflow_id'  => $workflow->workflow_id,
                    'stages_name'  => $stageData['stages_name'],
                ],
                [
                    'stage_order'       => $stageData['stage_order'],
                    'stage_description' => $stageData['stage_description'],
                    'is_win_stage'      => $stageData['is_win_stage'],
                    'is_active'         => true,
                    'is_required'       => true,
                ]
            );

            foreach ($stageData['documents'] as $doc) {
                $docType = $docTypes[$doc['document_name']] ?? null;

                StagesDocument::firstOrCreate(
                    [
                        'stages_id'        => $stage->workflow_stage_id,
                        'document_type_id' => $docType?->document_type_id,
                    ],
                    [
                        'document_type' => $doc['document_name'],
                        'description'   => $doc['description'],
                        'mandatory'     => $doc['mandatory'],
                        'allow_client'  => $doc['allow_client'],
                        'url'           => null,
                    ]
                );
            }
        }
    }
}
