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
        Schema::create('workflow_stages', function (Blueprint $table) {
            $table->id('workflow_stage_id');
            $table->string('stages_name');
            $table->text('stage_description')->nullable();
            $table->unsignedBigInteger('workflow_id')->nullable();
            $table->boolean('is_win_stage')->default(false);
            $table->boolean('is_active')->default(true);
            $table->integer('stage_order');
            $table->json('required_documents')->nullable();
            $table->boolean('is_required')->default(true);
            $table->timestamps();
            $table->foreign('workflow_id')->references('workflow_id')->on('workflows');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('workflow_stages');
    }
};
