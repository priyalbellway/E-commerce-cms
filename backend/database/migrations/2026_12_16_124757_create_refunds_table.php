
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('refunds', function (Blueprint $table) {
            $table->id();

            // Related payment
            $table->foreignId('payment_id')
                ->constrained('payments')
                ->cascadeOnDelete();

            // Razorpay refund reference
            $table->string('gateway_refund_id')
                ->nullable()
                ->unique();

            // Refund details
            $table->decimal('amount', 12, 2);
            $table->string('currency', 3)->default('INR');

            // pending, processed, failed
            $table->string('status')->default('pending');

            // Refund reason and failure details
            $table->text('reason')->nullable();
            $table->text('failure_reason')->nullable();

            // Admin who initiated the refund
            $table->foreignId('initiated_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            // Gateway response
            $table->json('gateway_response')->nullable();

            // Refund timestamps
            $table->timestamp('processed_at')->nullable();
            $table->timestamp('failed_at')->nullable();

            $table->timestamps();

            // Indexes
            $table->index('status');
            $table->index('payment_id');
            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('refunds');
    }
};
