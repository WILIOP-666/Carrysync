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
        Schema::create('partner_workflows', function (Blueprint $table) {
            $table->id('partner_workflow_id');
            $table->unsignedBigInteger('partner_id');
            $table->unsignedBigInteger('workflow_id');
            $table->timestamps();
            
            $table->foreign('partner_id')->references('partner_id')->on('partners')->onDelete('cascade');
            $table->foreign('workflow_id')->references('workflow_id')->on('workflows')->onDelete('cascade');
            
            // Prevent duplicate entries
            $table->unique(['partner_id', 'workflow_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('partner_workflows');
    }
};
