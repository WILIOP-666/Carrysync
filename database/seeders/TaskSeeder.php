<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Task;
use App\Models\Application;
use App\Models\User;
use App\Models\WorkflowStages;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class TaskSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $admin = User::where('email', 'admin@gmail.com')->first();
        $user = User::where('email', 'user@gmail.com')->first();
        
        if (!$admin || !$user) {
            $this->command->error('❌ Run DatabaseSeeder or UserTeamSeeder first to create admin and test users.');
            return;
        }

        $applications = Application::with('client')->get();
        
        if ($applications->isEmpty()) {
            $this->command->error('❌ No applications found. Run ApplicationSeeder first.');
            return;
        }

        // ── 1. Ensure Workflow Stages exist for the workflows ───────────────────
        // We'll create some default stages if none exist for our workflows
        $workflowIds = $applications->pluck('workflow_id')->unique();
        
        foreach ($workflowIds as $wfId) {
            $existingStages = WorkflowStages::where('workflow_id', $wfId)->count();
            if ($existingStages === 0) {
                $stages = [
                    ['name' => 'Consultation', 'order' => 1],
                    ['name' => 'Documentation', 'order' => 2],
                    ['name' => 'Submission', 'order' => 3],
                    ['name' => 'Review', 'order' => 4],
                    ['name' => 'Finalized', 'order' => 5],
                ];

                foreach ($stages as $s) {
                    WorkflowStages::updateOrCreate([
                        'workflow_id' => $wfId,
                        'stages_name' => $s['name'],
                    ], [
                        'stage_order' => $s['order'],
                        'is_active'   => true,
                    ]);
                }
            }
        }

        // ── 2. Create Tasks ─────────────────────────────────────────────────────
        $tasksData = [
            [
                'title' => 'Follow up on missing documents',
                'category' => 'Follow Up',
                'priority' => 'high',
                'status' => 'to_do',
                'description' => 'Client needs to provide birth certificate and transcripts.',
            ],
            [
                'title' => 'Initial consultation meeting',
                'category' => 'Meeting',
                'priority' => 'low',
                'status' => 'completed',
                'description' => 'Discussed requirements for the visa subclass 500.',
            ],
            [
                'title' => 'Send invoice for service fee',
                'category' => 'Billing',
                'priority' => 'medium',
                'status' => 'in_progress',
                'description' => 'Waiting for the finance team to confirm the amount.',
            ],
            [
                'title' => 'Review application draft',
                'category' => 'Review',
                'priority' => 'urgent',
                'status' => 'in_review',
                'description' => 'Final check before submitting to the portal.',
            ],
            [
                'title' => 'Finalize contract signature',
                'category' => 'Legal',
                'priority' => 'medium',
                'status' => 'to_do',
                'description' => 'Both parties need to sign via DocuSign.',
            ],
            [
                'title' => 'Schedule medical checkup',
                'category' => 'Health',
                'priority' => 'low',
                'status' => 'to_do',
                'description' => 'Book appointment with approved Bupa clinic.',
            ],
        ];

        foreach ($applications as $index => $app) {
            // Get random stage for this workflow
            $stage = WorkflowStages::where('workflow_id', $app->workflow_id)->inRandomOrder()->first();
            
            // Create 1-2 tasks per application
            $numTasks = rand(1, 2);
            for ($i = 0; $i < $numTasks; $i++) {
                $data = $tasksData[rand(0, count($tasksData) - 1)];
                
                $task = Task::updateOrCreate([
                    'application_id' => $app->application_id,
                    'title'          => $data['title'],
                ], [
                    'stage_id'       => $stage ? $stage->workflow_stage_id : null,
                    'category'       => $data['category'],
                    'assignee_id'    => rand(0, 1) ? $admin->id : $user->id,
                    'priority'       => $data['priority'],
                    'status'         => $data['status'],
                    'duedate'        => Carbon::now()->addDays(rand(1, 14)),
                    'description'    => $data['description'],
                    'send_via'       => rand(0, 1) ? 'email' : 'sms',
                    'created_by'     => $admin->id,
                ]);

                // ── 3. Add random attachment for some tasks ─────────────────────
                if (rand(0, 1)) {
                    $ext = rand(0, 1) ? 'pdf' : 'png';
                    \App\Models\Attachment::firstOrCreate([
                        'task_id'        => $task->task_id,
                        'application_id' => $app->application_id,
                        'file_type'      => $ext,
                    ], [
                        'file_name'      => 'Document_Ref_' . rand(100, 999) . '.' . $ext,
                        'file_size'      => rand(50000, 500000),
                        'url'            => 'tasks/attachments/dummy.' . $ext,
                        'users_id'       => $admin->id,
                    ]);
                }
            }
        }

        $this->command->info('✅ TaskSeeder: Tasks seeded successfully.');
    }
}
