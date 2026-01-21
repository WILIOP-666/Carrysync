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
        Schema::create('manage_emails', function (Blueprint $table) {
            $table->id();
            $table->string('email_id');
            $table->string('display_name')->nullable();
            $table->string('nipuna_email')->nullable();
            $table->enum('incoming_rule', ['all', 'nipuna'])->default('all');
            $table->json('shared_users')->nullable();
            $table->text('email_signature')->nullable();
            $table->boolean('is_active')->default(false);
            $table->unsignedBigInteger('created_by')->nullable();
            $table->timestamps();

            $table->foreign('created_by')->references('id')->on('users');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('manage_emails');
    }
};
