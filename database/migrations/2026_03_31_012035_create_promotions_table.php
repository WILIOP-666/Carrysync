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
        Schema::create('promotions', function (Blueprint $table) {
            $table->id('promotion_id');
            $table->unsignedBigInteger('partner_id')->nullable();
            $table->string('title');
            $table->text('description');
            $table->date('start_date');
            $table->date('expiry_date');
            $table->enum('related_to', ['all', 'selected'])->default('all');
            $table->json('products')->nullable();
            $table->timestamps();
            $table->foreign('partner_id')
                ->references('partner_id')
                ->on('partners')
                ->nullOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('promotions');
    }
};
