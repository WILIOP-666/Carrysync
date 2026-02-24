<?php

namespace App\Services;

use App\Models\Activity;
use App\Models\Application;
use App\Models\ApplicationStage;
use App\Models\WorkflowStages;
use Illuminate\Support\Facades\DB;

class WorkflowStageService
{
    /**
     * Initialize stages for a new application.
     */
    public function initializeStages(Application $application): void
    {
        $stages = WorkflowStages::where('workflow_id', $application->workflow_id)
            ->orderBy('stage_order')
            ->get();

        DB::transaction(function () use ($application, $stages) {
            foreach ($stages as $stage) {
                ApplicationStage::create([
                    'application_id' => $application->application_id,
                    'stage_id' => $stage->stage_id,
                    'status' => $stage->stage_order === 1 ? 'in_progress' : 'pending',
                    'started_at' => $stage->stage_order === 1 ? now() : null,
                ]);
            }
        });
    }

    /**
     * Get the current active stage for an application.
     */
    public function getCurrentStage(int $applicationId): ?ApplicationStage
    {
        return ApplicationStage::where('application_id', $applicationId)
            ->where('status', 'in_progress')
            ->with('stage')
            ->first();
    }

    /**
     * Get all stages with their completion status.
     */
    public function getStagesWithStatus(int $applicationId): array
    {
        $application = Application::with('workflow')->findOrFail($applicationId);
        
        $allStages = WorkflowStages::where('workflow_id', $application->workflow_id)
            ->orderBy('stage_order')
            ->get();

        $applicationStages = ApplicationStage::where('application_id', $applicationId)
            ->get()
            ->keyBy('stage_id');

        return $allStages->map(function ($stage) use ($applicationStages) {
            $appStage = $applicationStages->get($stage->stage_id);
            
            return [
                'id' => $stage->stage_id,
                'name' => $stage->stage_name,
                'description' => $stage->stage_description,
                'order' => $stage->stage_order,
                'is_required' => $stage->is_required,
                'required_documents' => $stage->required_documents,
                'status' => $appStage ? $appStage->status : 'pending',
                'started_at' => $appStage?->started_at,
                'completed_at' => $appStage?->completed_at,
                'is_current' => $appStage && $appStage->status === 'in_progress',
                'can_move_next' => $this->canMoveToNextStage($stage, $appStage),
                'can_move_back' => $this->canMoveToPreviousStage($stage, $appStage),
            ];
        })->toArray();
    }

    /**
     * Move to the next stage.
     */
    public function moveToNextStage(
        int $applicationId,
        int $userId,
        ?string $notes = null
    ): array {
        return DB::transaction(function () use ($applicationId, $userId, $notes) {
            $currentStage = $this->getCurrentStage($applicationId);
            
            if (!$currentStage) {
                throw new \Exception('No active stage found');
            }

            // Validate stage completion
            $this->validateStageCompletion($currentStage);

            $nextStage = $currentStage->stage->nextStage();
            
            if (!$nextStage) {
                throw new \Exception('This is the last stage');
            }

            // Complete current stage
            $currentStage->update([
                'status' => 'completed',
                'completed_at' => now(),
                'completed_by' => $userId,
                'notes' => $notes,
            ]);

            // Activate next stage
            $nextApplicationStage = ApplicationStage::where('application_id', $applicationId)
                ->where('stage_id', $nextStage->stage_id)
                ->first();

            $nextApplicationStage->update([
                'status' => 'in_progress',
                'started_at' => now(),
            ]);

            // Log activity
            Activity::createStageMove(
                $applicationId,
                $currentStage->stage_id,
                $nextStage->stage_id,
                $userId
            );

            return [
                'success' => true,
                'message' => 'Successfully moved to next stage',
                'current_stage' => [
                    'id' => $nextStage->stage_id,
                    'name' => $nextStage->stage_name,
                    'order' => $nextStage->stage_order,
                ],
            ];
        });
    }

    /**
     * Move to the previous stage.
     */
    public function moveToPreviousStage(
        int $applicationId,
        int $userId,
        ?string $reason = null
    ): array {
        return DB::transaction(function () use ($applicationId, $userId, $reason) {
            $currentStage = $this->getCurrentStage($applicationId);
            
            if (!$currentStage) {
                throw new \Exception('No active stage found');
            }

            $previousStage = $currentStage->stage->previousStage();
            
            if (!$previousStage) {
                throw new \Exception('This is the first stage');
            }

            // Reset current stage
            $currentStage->update([
                'status' => 'pending',
                'started_at' => null,
            ]);

            // Reactivate previous stage
            $previousApplicationStage = ApplicationStage::where('application_id', $applicationId)
                ->where('stage_id', $previousStage->stage_id)
                ->first();

            $previousApplicationStage->update([
                'status' => 'in_progress',
                'completed_at' => null,
                'completed_by' => null,
                'notes' => $reason,
            ]);

            // Log activity
            Activity::createStageMove(
                $applicationId,
                $currentStage->stage_id,
                $previousStage->stage_id,
                $userId
            );

            return [
                'success' => true,
                'message' => 'Successfully moved to previous stage',
                'current_stage' => [
                    'id' => $previousStage->stage_id,
                    'name' => $previousStage->stage_name,
                    'order' => $previousStage->stage_order,
                ],
            ];
        });
    }

    /**
     * Check if can move to next stage.
     */
    private function canMoveToNextStage(
        WorkflowStages $stage,
        ?ApplicationStage $appStage
    ): bool {
        if (!$appStage || $appStage->status !== 'in_progress') {
            return false;
        }

        return !$stage->isLastStage();
    }

    /**
     * Check if can move to previous stage.
     */
    private function canMoveToPreviousStage(
        WorkflowStages $stage,
        ?ApplicationStage $appStage
    ): bool {
        if (!$appStage || $appStage->status !== 'in_progress') {
            return false;
        }

        return !$stage->isFirstStage();
    }

    /**
     * Validate if a stage can be completed.
     */
    private function validateStageCompletion(ApplicationStage $applicationStage): void
    {
        $stage = $applicationStage->stage;
        
        // Check required documents
        if ($stage->required_documents && !empty($stage->required_documents)) {
            $hasDocuments = Activity::where('application_id', $applicationStage->application_id)
                ->where('stage_id', $stage->stage_id)
                ->where('activity_type', 'document')
                ->exists();

            if (!$hasDocuments) {
                throw new \Exception(
                    "Required documents are missing for stage: {$stage->stage_name}"
                );
            }
        }

        // Add more validation rules here
    }

    /**
     * Get progress percentage for an application.
     */
    public function getProgress(int $applicationId): int
    {
        $application = Application::findOrFail($applicationId);
        
        $totalStages = WorkflowStages::where('workflow_id', $application->workflow_id)
            ->count();

        $completedStages = ApplicationStage::where('application_id', $applicationId)
            ->where('status', 'completed')
            ->count();

        if ($totalStages === 0) {
            return 0;
        }

        return (int) (($completedStages / $totalStages) * 100);
    }
}