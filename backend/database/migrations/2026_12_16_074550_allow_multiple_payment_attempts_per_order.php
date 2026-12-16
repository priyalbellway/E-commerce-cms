
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // First create a normal index for the foreign key.
        Schema::table('payments', function (Blueprint $table) {
            $table->index('order_id', 'payments_order_id_index');
        });

        // Now safely remove the unique constraint.
        Schema::table('payments', function (Blueprint $table) {
            $table->dropUnique('payments_order_id_unique');
        });
    }

    public function down(): void
    {
        // Restore unique constraint first.
        Schema::table('payments', function (Blueprint $table) {
            $table->unique('order_id', 'payments_order_id_unique');
        });

        // Then remove the normal index.
        Schema::table('payments', function (Blueprint $table) {
            $table->dropIndex('payments_order_id_index');
        });
    }
};
