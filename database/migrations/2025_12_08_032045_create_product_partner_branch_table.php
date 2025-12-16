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
        Schema::create('product_partner_branches', function (Blueprint $table) {
            $table->id('product_partner_branches_id');
            $table->unsignedBigInteger('product_id');
            $table->unsignedBigInteger('partner_branch_id');
            $table->timestamps();

            // Foreign keys
            $table->foreign('product_id')
                ->references('product_id')
                ->on('products')
                ->onDelete('cascade');
                
            $table->foreign('partner_branch_id')
                ->references('partner_branch_id')
                ->on('partner_branches')
                ->onDelete('cascade');

            // Prevent duplicate entries
            $table->unique(['product_id', 'partner_branch_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('product_partner_branches');
    }
};
