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
        Schema::create('composed_emails', function (Blueprint $table) {
            $table->id('composed_email_id');
            $table->unsignedBigInteger('application_id')->nullable();
            $table->unsignedBigInteger('workflow_id')->nullable();
            $table->unsignedBigInteger('stages_id')->nullable();
            $table->string('sender');
            $table->unsignedBigInteger('assignee_id');
            $table->string('subject');
            $table->text('description')->nullable();
            $table->timestamps();
            $table->foreign('application_id')->references('application_id')->on('applications');
            $table->foreign('workflow_id')->references('workflow_id')->on('workflows');
            $table->foreign('stages_id')->references('workflow_stage_id')->on('workflow_stages');
            $table->foreign('assignee_id')->references('id')->on('users');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('composed_emails');
    }
};
