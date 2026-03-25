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
            if (!Schema::hasColumn('clients', 'office_branch_id')) {
                $table->unsignedBigInteger('office_branch_id')->nullable()->after('assignee_id');
                $table->foreign('office_branch_id')
                    ->references('office_branch_id')
                    ->on('office_branches');
            }

            if (!Schema::hasColumn('clients', 'internal_id')) {
                $table->string('internal_id')->nullable()->unique()->after('dob');
            }

            if (!Schema::hasColumn('clients', 'phone')) {
                $table->string('phone')->nullable()->after('internal_id');
            }

            if (!Schema::hasColumn('clients', 'added_from')) {
                $table->string('added_from')->nullable()->after('phone');
            }

            if (!Schema::hasColumn('clients', 'notes')) {
                $table->text('notes')->nullable()->after('added_from');
            }

            if (!Schema::hasColumn('clients', 'client_portal')) {
                $table->string('client_portal')->nullable()->after('notes');
            }

            if (!Schema::hasColumn('clients', 'tags')) {
                $table->string('tags')->nullable()->after('client_portal');
            }

            if (!Schema::hasColumn('clients', 'status')) {
                $table->string('status')->nullable()->after('tags');
            }

            if (!Schema::hasColumn('clients', 'priority')) {
                $table->string('priority')->nullable()->after('status');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('clients', function (Blueprint $table) {
            if (Schema::hasColumn('clients', 'office_branch_id')) {
                $table->dropForeign(['office_branch_id']);
                $table->dropColumn('office_branch_id');
            }

            if (Schema::hasColumn('clients', 'priority')) {
                $table->dropColumn('priority');
            }

            if (Schema::hasColumn('clients', 'status')) {
                $table->dropColumn('status');
            }

            if (Schema::hasColumn('clients', 'tags')) {
                $table->dropColumn('tags');
            }

            if (Schema::hasColumn('clients', 'client_portal')) {
                $table->dropColumn('client_portal');
            }

            if (Schema::hasColumn('clients', 'notes')) {
                $table->dropColumn('notes');
            }

            if (Schema::hasColumn('clients', 'added_from')) {
                $table->dropColumn('added_from');
            }

            if (Schema::hasColumn('clients', 'phone')) {
                $table->dropColumn('phone');
            }

            if (Schema::hasColumn('clients', 'internal_id')) {
                $table->dropUnique('clients_internal_id_unique');
                $table->dropColumn('internal_id');
            }
        });
    }
};

