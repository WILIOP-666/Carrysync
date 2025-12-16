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
        Schema::create('stages_documents', function (Blueprint $table) {
            $table->id('stages_document_id');
            $table->string('document_type')->nullable();
            $table->string('url')->nullable();
            $table->text('description');
            $table->boolean('allow_client')->default(false);
            $table->boolean('mandatory')->default(false);
            $table->unsignedBigInteger('stages_id');
            $table->unsignedBigInteger('document_type_id')->nullable();
            $table->timestamps();
            $table->foreign('stages_id')->references('workflow_stage_id')->on('workflow_stages');
            $table->foreign('document_type_id')->references('document_type_id')->on('document_types');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('stages_documents');
    }
};
