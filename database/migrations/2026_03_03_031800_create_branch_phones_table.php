<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('branch_phones', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('office_branch_id');
            $table->string('contact_type', 100)->nullable();
            $table->string('phone_code', 10)->nullable();
            $table->string('phone_number', 50);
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
        Schema::dropIfExists('branch_phones');
    }
};
