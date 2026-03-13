<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('interested_services', function (Blueprint $table) {
            $table->id('service_id');                          // PRIMARY KEY - auto increment
            $table->unsignedBigInteger('client_id');           // FOREIGN KEY → clients.client_id
            $table->unsignedBigInteger('workflow_id')->nullable(); // FOREIGN KEY → workflows.workflow_id
            $table->unsignedBigInteger('partner_id')->nullable();  // FOREIGN KEY → partners.partner_id
            $table->unsignedBigInteger('product_id')->nullable();  // FOREIGN KEY → products.product_id
            $table->string('branch')->nullable();
            $table->string('status')->default('In Draft');
            $table->date('expected_start_date')->nullable();
            $table->date('expected_win_date')->nullable();
            $table->text('comment')->nullable();
            $table->timestamps();

            // Foreign key constraints
            $table->foreign('client_id')
                ->references('client_id')->on('clients')
                ->onDelete('cascade');

            $table->foreign('workflow_id')
                ->references('workflow_id')->on('workflows')
                ->onDelete('set null');

            $table->foreign('partner_id')
                ->references('partner_id')->on('partners')
                ->onDelete('set null');

            $table->foreign('product_id')
                ->references('product_id')->on('products')
                ->onDelete('set null');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('interested_services');
    }
};
