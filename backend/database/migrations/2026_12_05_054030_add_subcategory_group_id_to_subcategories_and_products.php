
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('subcategories', function (Blueprint $table) {
            $table->foreignId('subcategory_group_id')
                ->nullable()
                ->after('category_id')
                ->constrained('subcategory_groups')
                ->nullOnDelete();
        });

        Schema::table('products', function (Blueprint $table) {
            $table->foreignId('subcategory_group_id')
                ->nullable()
                ->after('category_id')
                ->constrained('subcategory_groups')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->dropForeign(['subcategory_group_id']);
            $table->dropColumn('subcategory_group_id');
        });

        Schema::table('subcategories', function (Blueprint $table) {
            $table->dropForeign(['subcategory_group_id']);
            $table->dropColumn('subcategory_group_id');
        });
    }
};
