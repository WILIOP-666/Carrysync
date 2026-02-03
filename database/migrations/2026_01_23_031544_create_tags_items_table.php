<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tags_items', function (Blueprint $table) {
            $table->id(); // PK: int

            // FK: tags_types_id
            $table->foreignId('tags_types_id')
                ->constrained('tags_types')
                ->onDelete('cascade'); // Hapus item jika type dihapus

            $table->string('tags_item_name'); // string

            // Enum color sesuai request
            $table->enum('item_color', [
                '#101828',
                '#6363AE',
                '#F79009',
                '#079455',
                '#FF452C'
            ])->default('#6363AE');

            $table->boolean('status')->default(true); // boolean (Default Active)
            $table->timestamps(); // created_at, updated_at
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tags_items');
    }
};
