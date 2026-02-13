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
        Schema::create('clients', function (Blueprint $table) {
            $table->id('client_id');
            $table->string('name');
            $table->string('email')->unique();
            $table->unsignedBigInteger('assignee_id');
            $table->unsignedBigInteger('office_branch_id');
            $table->tinyInteger('rating')->nullable();
            $table->date('dob')->nullable();
            $table->string('internal_id')->nullable()->unique();
            // $table->string('client_id')->nullable();
            $table->string('phone')->nullable();
            $table->string('added_from')->nullable();
            $table->text('notes')->nullable();
            $table->string('client_portal')->nullable();
            $table->string('tags')->nullable();
            $table->string('status')->nullable();
            $table->string('priority')->nullable();
            $table->timestamps();
            $table->foreign('assignee_id')->references('id')->on('users');
            $table->foreign('office_branch_id')->references('office_branch_id')->on('office_branches');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('clients');
    }
};
