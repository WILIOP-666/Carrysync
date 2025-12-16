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
        Schema::create('tasks', function (Blueprint $table) {
            $table->id('task_id');
            $table->string('title');
            $table->string('category');
            $table->unsignedBigInteger('assignee_id')->nullable();
            $table->enum('priority', ['low','medium','high','urgent']);
            $table->dateTime('duedate')->nullable();
            $table->text('description')->nullable();
            $table->enum('send_via', ['email','sms']);
            $table->string('before')->nullable();
            $table->timestamps();
            $table->foreign('assignee_id')->references('id')->on('users');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tasks');
    }
};
