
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
        Schema::create('orders', function (Blueprint $table) {
            $table->id();

            // Customer Information
            $table->foreignId('user_id')
                ->constrained('users')
                ->restrictOnDelete();

            // Unique Order Number
            $table->string('order_number')->unique();

            // Delivery Address Snapshot
            $table->json('address_snapshot');

            // Order Price Details
            $table->decimal('subtotal', 12, 2)->default(0);
            $table->decimal('shipping_charge', 12, 2)->default(0);
            $table->decimal('discount', 12, 2)->default(0);
            $table->decimal('tax_amount', 12, 2)->default(0);
            $table->decimal('total_amount', 12, 2)->default(0);

            // Currency
            $table->string('currency', 3)->default('INR');

            // Payment Information
            $table->string('payment_method')->default('razorpay');
            $table->string('payment_status')->default('pending');

            // Order Status
            $table->string('order_status')->default('pending');

            // Optional Notes
            $table->text('notes')->nullable();

            $table->timestamps();

            // Indexes
            $table->index('order_status');
            $table->index('payment_status');
            $table->index('created_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
