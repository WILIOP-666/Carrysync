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
        Schema::create('products', function (Blueprint $table) {
            $table->id('product_id');
            $table->string('name');
            $table->enum('sync', ['auto_synced','not_synced']);
            $table->unsignedBigInteger('partner_id');
            $table->enum('revenue_type', ['revenue_from_client','commision_from_partner']);
            $table->string('duration')->nullable();
            $table->string('intake_month')->nullable();
            $table->text('description')->nullable();
            $table->text('notes')->nullable();
            $table->string('product_type')->nullable();
            $table->tinyInteger('enrolled')->nullable();
            $table->tinyInteger('in_progress')->nullable();
            $table->timestamps();
            $table->foreign('partner_id')->references('partner_id')->on('partners');
<<<<<<< Updated upstream
=======
            $table->foreign('product_type_id')->references('product_type_id')->on('product_types');
>>>>>>> Stashed changes
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
