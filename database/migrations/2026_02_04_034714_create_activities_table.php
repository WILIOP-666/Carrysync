<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('activities', function (Blueprint $table) {
            $table->id('activity_id');
            $table->foreignId('application_id')->constrained('applications', 'application_id')->onDelete('cascade');
            $table->foreignId('stage_id')->nullable()->constrained('workflow_stages', 'workflow_stage_id')->nullOnDelete();
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->enum('activity_type', ['stage_move', 'note', 'document', 'email', 'comment', 'status_change']);
            $table->string('title')->nullable();
            $table->text('description')->nullable();
            $table->json('metadata')->nullable();
            $table->timestamps();
            
            // Indexes for performance
            $table->index(['application_id', 'created_at']);
            $table->index(['stage_id', 'activity_type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('activities');
    }
};