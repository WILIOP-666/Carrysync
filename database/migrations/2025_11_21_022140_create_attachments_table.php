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
        Schema::create('attachments', function (Blueprint $table) {
            $table->id('attachment_id');
            $table->string('url');
            $table->string('file_name');
            $table->string('file_type', 50);
            $table->bigInteger('file_size')->nullable();
            $table->string('mime_type')->nullable();
            $table->string('checklist_item')->nullable();
            $table->unsignedBigInteger('users_id');
            $table->unsignedBigInteger('task_id')->nullable();
            $table->unsignedBigInteger('application_id')->nullable();
            $table->unsignedBigInteger('workflow_id')->nullable();
            $table->unsignedBigInteger('stages_id')->nullable();
            $table->timestamps();
            $table->softDeletes();
            $table->foreign('users_id')->references('id')->on('users');
            $table->foreign('task_id')->references('task_id')->on('tasks');
            $table->foreign('application_id')->references('application_id')->on('applications');
            $table->foreign('workflow_id')->references('workflow_id')->on('workflows');
            $table->foreign('stages_id')->references('workflow_stage_id')->on('workflow_stages');
            $table->foreignId('partner_id')->nullable()->after('application_id')->constrained('partners', 'partner_id')->nullOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('attachments');
    }
};
