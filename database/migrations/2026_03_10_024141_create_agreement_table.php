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
        Schema::create('partner_agreements', function (Blueprint $table) {
            $table->id('agreement_id');
            $table->unsignedBigInteger('partner_id')->unique(); // one agreement per partner
            $table->date('contract_expiry_date');
            $table->json('representing_regions')->nullable();
            $table->decimal('commission_percentage', 5, 2);
            $table->foreignId('default_super_agent_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            // Foreign keys
            $table->foreign('partner_id')
                ->references('partner_id')
                ->on('partners')
                ->cascadeOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('agreements');
    }
};
