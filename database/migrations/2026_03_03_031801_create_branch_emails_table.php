<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('branch_emails', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('office_branch_id');
            $table->string('email_type', 100)->nullable();
            $table->string('email_address', 255);
            $table->boolean('is_prefered')->default(false);
            $table->timestamps();

            $table->foreign('office_branch_id')
                ->references('office_branch_id')
                ->on('office_branches')
                ->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('branch_emails');
    }
};
