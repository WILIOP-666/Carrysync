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
        Schema::create('permissions', function (Blueprint $table) {
            $table->id();
            $table->string('permission_name')->unique(); // e.g., 'clients.create'
            $table->string('resource')->nullable(); // e.g., 'CRM'
            $table->string('action'); // e.g., 'create', 'read', 'update', 'delete'
            $table->string('display_name'); // e.g., 'Create Clients'
            $table->text('description')->nullable();
            $table->timestamps();

            $table->index(['resource', 'action']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('permissions');
    }
};
