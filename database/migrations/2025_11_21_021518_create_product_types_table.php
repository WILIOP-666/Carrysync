<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     */
    public function up(): void
    {
        Schema::create('product_types', function (Blueprint $table) {
            $table->id('product_type_id');
            // Tambahan: Relasi ke Master Category
            $table->unsignedBigInteger('master_category_id')->nullable();
            $table->string('type');
            // Tambahan: Status Active
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            // Opsional: Foreign Key (Hapus baris ini jika bikin error)
            // $table->foreign('master_category_id')->references('master_category_id')->on('master_categorys');
            // $table->unsignedBigInteger('master_category_id');
            // $table->timestamps();

            $table->foreign('master_category_id')->references('master_category_id')->on('master_categorys');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('product_types');
    }
};
