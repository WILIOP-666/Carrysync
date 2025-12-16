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
        Schema::create('workflow_offices', function (Blueprint $table) {
            $table->id('workflow_office_id');
            $table->unsignedBigInteger('workflow_id');
            $table->unsignedBigInteger('office_branch_id');
            $table->timestamps();
            $table->foreign('workflow_id')->references('workflow_id')->on('workflows');
            $table->foreign('office_branch_id')->references('office_branch_id')->on('office_branches');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('workflow_offices');
    }
};
