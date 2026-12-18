
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('order_items', function (Blueprint $table) {
            // GST snapshot at the time of order placement
            $table->decimal('gst_rate', 5, 2)->default(0)->after('total_price');

            // GST amount calculated for this order item
            $table->decimal('tax_amount', 12, 2)->default(0)->after('gst_rate');
        });
    }

    public function down(): void
    {
        Schema::table('order_items', function (Blueprint $table) {
            $table->dropColumn(['gst_rate', 'tax_amount']);
        });
    }
};
