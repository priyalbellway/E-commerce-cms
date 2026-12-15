
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();

            // Related Order
            $table->foreignId('order_id')
                ->constrained('orders')
                ->cascadeOnDelete();

            // Payment Gateway
            $table->string('payment_gateway')->default('razorpay');

            // Razorpay References
            $table->string('gateway_order_id')->nullable()->unique();
            $table->string('gateway_payment_id')->nullable()->unique();
            $table->string('gateway_signature')->nullable();

            // Payment Details
            $table->decimal('amount', 12, 2);
            $table->string('currency', 3)->default('INR');

            $table->string('payment_status')->default('pending');
            $table->string('payment_method')->nullable();

            // Gateway Response
            $table->json('gateway_response')->nullable();

            // Payment Timestamp
            $table->timestamp('paid_at')->nullable();

            $table->timestamps();

            // Indexes
            $table->index('payment_status');
            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};
