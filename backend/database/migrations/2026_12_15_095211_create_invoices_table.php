
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('invoices', function (Blueprint $table) {
            $table->id();

            // Related Order (One Invoice Per Order)
            $table->foreignId('order_id')
                ->unique()
                ->constrained('orders')
                ->restrictOnDelete();

            // Invoice Identification
            $table->string('invoice_number')->unique();
            $table->date('invoice_date');

            // Customer and Billing Snapshot
            $table->json('billing_snapshot');

            // Price Breakdown
            $table->decimal('subtotal', 12, 2)->default(0);
            $table->decimal('discount', 12, 2)->default(0);
            $table->decimal('shipping_charge', 12, 2)->default(0);
            $table->decimal('tax_amount', 12, 2)->default(0);
            $table->decimal('total_amount', 12, 2)->default(0);

            // Currency and Invoice Status
            $table->string('currency', 3)->default('INR');
            $table->string('invoice_status')->default('issued');

            // Optional PDF Storage Path
            $table->string('pdf_path')->nullable();

            $table->timestamps();

            // Index
            $table->index('invoice_date');
            $table->index('invoice_status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('invoices');
    }
};
