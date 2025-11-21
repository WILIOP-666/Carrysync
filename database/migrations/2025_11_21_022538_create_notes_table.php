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
            $table->id();
            $table->unsignedBigInteger('application_id')->nullable();
            $table->unsignedBigInteger('workflow_id')->nullable();
            $table->unsignedBigInteger('stages_id')->nullable();
            $table->string('title');
            $table->text('description')->nullable();
            $table->timestamps();
            $table->foreign('application_id')->references('id')->on('applications');
            $table->foreign('workflow_id')->references('id')->on('workflows');
            $table->foreign('stages_id')->references('id')->on('workflow_stages');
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
