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
        Schema::create('partner_types', function (Blueprint $table) {
            $table->id('partner_type_id');
            $table->unsignedBigInteger('master_category_id');
            $table->string('type');
            // Tambahan: Status Active
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->foreign('master_category_id')->references('master_category_id')->on('master_categorys');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('partner_types');
    }
};
