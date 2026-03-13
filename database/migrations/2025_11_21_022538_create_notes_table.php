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
        Schema::create('notes', function (Blueprint $table) {
            $table->id('note_id');
            $table->unsignedBigInteger('application_id')->nullable();
            $table->unsignedBigInteger('workflow_id')->nullable();
            $table->unsignedBigInteger('stages_id')->nullable();
            $table->unsignedBigInteger('created_by');
            $table->string('title');
            $table->text('description')->nullable();
            $table->string('category')->default('General');
            $table->json('tags')->nullable();
            $table->boolean('is_pinned')->default(false);
            $table->timestamps();
            $table->softDeletes();
            $table->foreign('application_id')->references('application_id')->on('applications');
            $table->foreign('workflow_id')->references('workflow_id')->on('workflows');
            $table->foreign('stages_id')->references('workflow_stage_id')->on('workflow_stages');
            $table->foreign('created_by')->references('id')->on('users');
            $table->foreignId('partner_id')->nullable()->after('application_id')
            ->constrained('partners', 'partner_id')->nullOnDelete();
        });
  }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('notes');
    }
};
