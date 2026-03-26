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
        Schema::table('clients', function (Blueprint $table) {
            // Single column indexes for filterable columns
            $table->index('name');
            $table->index('email');
            $table->index('status');
            $table->index('created_at');
            $table->index('assignee_id');
            $table->index('office_branch_id');
            
            // Composite indexes for common filter combinations
            $table->index(['status', 'priority']);
            $table->index(['office_branch_id', 'assignee_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('clients', function (Blueprint $table) {
            // Drop composite indexes
            $table->dropIndex(['status', 'priority']);
            $table->dropIndex(['office_branch_id', 'assignee_id']);
            
            // Drop single column indexes
            $table->dropIndex(['name']);
            $table->dropIndex(['email']);
            $table->dropIndex(['status']);
            $table->dropIndex(['created_at']);
            $table->dropIndex(['assignee_id']);
            $table->dropIndex(['office_branch_id']);
        });
    }
};
