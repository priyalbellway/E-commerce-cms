
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('coupons', function (Blueprint $table) {
            $table->id();

            // Coupon details
            $table->string('code')->unique();
            $table->enum('discount_type', ['fixed', 'percentage']);
            $table->decimal('discount_value', 10, 2);

            // Minimum cart amount for coupon eligibility
            $table->decimal('minimum_order_amount', 10, 2)->default(0);

            // Maximum discount (useful for percentage coupons)
            $table->decimal('maximum_discount', 10, 2)->nullable();

            // Usage limit for each individual customer
            $table->unsignedInteger('usage_limit_per_user')->default(10);

            // Coupon validity
            $table->dateTime('start_date')->nullable();
            $table->dateTime('expiry_date')->nullable();

            // Active / Inactive
            $table->boolean('is_active')->default(true);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('coupons');
    }
};
