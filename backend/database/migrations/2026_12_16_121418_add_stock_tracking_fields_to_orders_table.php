
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->boolean('stock_deducted')
                ->default(false)
                ->after('cancellation_admin_note');

            $table->boolean('stock_restored')
                ->default(false)
                ->after('stock_deducted');
        });

        // Backfill historical orders:
        // These statuses indicate that inventory was deducted
        // by the existing payment verification workflow.
        DB::table('orders')
            ->where('payment_status', 'paid')
            ->whereIn('order_status', [
                'confirmed',
                'processing',
                'shipped',
                'delivered',
            ])
            ->update([
                'stock_deducted' => true,
                'stock_restored' => false,
            ]);
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn([
                'stock_deducted',
                'stock_restored',
            ]);
        });
    }
};
