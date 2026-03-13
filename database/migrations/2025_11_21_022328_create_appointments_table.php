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
        Schema::create('appointments', function (Blueprint $table) {
            $table->id('appointment_id');
            $table->unsignedBigInteger('application_id')->nullable();
            $table->unsignedBigInteger('partner_id')->nullable();
            $table->unsignedBigInteger('workflow_id')->nullable();
            $table->unsignedBigInteger('stages_id')->nullable();
            $table->string('client_name');
            $table->string('title');
            $table->string('timezone');
            $table->date('date');
            $table->time('time');
            $table->text('description')->nullable();
            $table->enum('related_to', ['client','partner']);
            $table->unsignedBigInteger('assignee_id');
            $table->json('invitees')->nullable()->after('description');
            $table->string('meeting_url')->nullable()->after('invitees');
            $table->enum('status', ['Upcoming', 'Completed', 'Cancelled'])->default('Upcoming')->after('meeting_url');
            $table->text('reschedule_reason')->nullable();
            $table->timestamps();
            $table->foreign('application_id')->references('application_id')->on('applications');
            $table->foreign('workflow_id')->references('workflow_id')->on('workflows');
            $table->foreign('stages_id')->references('workflow_stage_id')->on('workflow_stages');
            $table->foreign('assignee_id')->references('id')->on('users');
            $table->foreign('partner_id')->references('partner_id')->on('partners')->nullOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('appointments');
    }
};
