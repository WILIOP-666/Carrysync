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
        Schema::create('applications', function (Blueprint $table) {
            $table->id('application_id');
            $table->string('application_name');
            $table->unsignedBigInteger('workflow_id');
            $table->unsignedBigInteger('partner_id');
            $table->unsignedBigInteger('product_id');
            $table->unsignedBigInteger('client_id');
            $table->integer('sales_forecast')->nullable();
            $table->enum('status', ['at_halt', 'in_progress', 'discontinued', 'completed']);
            $table->date('started_date')->nullable();
            $table->timestamps();
            $table->foreign('workflow_id')->references('workflow_id')->on('workflows');
            $table->foreign('partner_id')->references('partner_id')->on('partners');
            $table->foreign('product_id')->references('product_id')->on('products');
            $table->foreign('client_id')->references('client_id')->on('clients');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('applications');
    }
};
