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
        Schema::create('partners', function (Blueprint $table) {
            $table->id();
            $table->string('url')->nullable();
            $table->unsignedBigInteger('master_category_id');
            $table->unsignedBigInteger('partner_type_id');
            $table->string('partner_type');
            $table->string('partner_name');
            $table->string('currency')->nullable();
            $table->string('bussiness_registration_number')->nullable();
            $table->string('street')->nullable();
            $table->string('city')->nullable();
            $table->string('state')->nullable();
            $table->string('zip')->nullable();
            $table->string('country')->nullable();
            $table->string('phone')->nullable();
            $table->string('email')->nullable();
            $table->string('fax')->nullable();
            $table->string('website')->nullable();
            $table->unsignedBigInteger('partner_branch_id');
            $table->timestamps();
            $table->foreign('master_category_id')->references('id')->on('master_categorys');
            $table->foreign('partner_type_id')->references('id')->on('partner_types');
            $table->foreign('partner_branch_id')->references('id')->on('partner_branchs');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('partners');
    }
};
