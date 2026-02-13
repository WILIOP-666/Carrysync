<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('tasks', function (Blueprint $table) {
            $table->id('task_id');
            $table->string('title');
            $table->string('category');
            $table->unsignedBigInteger('assignee_id')->nullable();
            $table->enum('priority', ['low','medium','high','urgent']);
            $table->enum('status', ['to_do', 'in_progress', 'in_review', 'completed'])->default('to_do')->after('priority');
            $table->dateTime('duedate')->nullable();
            $table->text('description')->nullable();
            $table->enum('send_via', ['email','sms']);
            $table->string('before')->nullable();
            $table->timestamps();
            $table->foreign('assignee_id')->references('id')->on('users');
            $table->foreignId('application_id')->nullable()->after('task_id')->constrained('applications', 'application_id')->nullOnDelete();
            $table->foreignId('stage_id')->nullable()->after('application_id')->constrained('workflow_stages', 'workflow_stage_id')->nullOnDelete();
            $table->foreignId('created_by')->nullable()->after('description')->constrained('users')->nullOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tasks');
    }
};
