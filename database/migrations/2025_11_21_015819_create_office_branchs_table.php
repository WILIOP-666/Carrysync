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
        Schema::create('office_branches', function (Blueprint $table) {
            $table->id('office_branch_id');
            $table->string('company_name');
            $table->string('website')->nullable();
            $table->enum('branch_type', ['head_office','branch_office']);
            $table->string('registered_business_name')->nullable();
            $table->string('registration_number')->nullable();
            $table->boolean('is_active')->default(true);
            $table->string('profile_url')->nullable();
            $table->string('address_type')->nullable();
            $table->boolean('is_default')->default(true);
            $table->string('address')->nullable();
            $table->string('country')->nullable();
            $table->string('state')->nullable();
            $table->string('city')->nullable();
            $table->string('zipcode')->nullable();
            $table->string('contact_type')->nullable();
            $table->string('phone_number')->nullable();
            $table->boolean('is_prefered_number')->default(true);
            $table->string('email_type')->nullable();
            $table->string('email_address')->nullable();
            $table->boolean('is_prefered_email')->default(true);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('office_branches');
    }
};
