
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('coupon_usages', function (Blueprint $table) {
            $table->id();

            // Coupon reference
            $table->foreignId('coupon_id')
                ->constrained('coupons')
                ->cascadeOnDelete();

            // Customer reference
            $table->foreignId('user_id')
                ->constrained('users')
                ->cascadeOnDelete();

            // Successful coupon usage count for this customer
            $table->unsignedInteger('usage_count')->default(0);

            $table->timestamps();

            // One usage record per coupon per customer
            $table->unique(['coupon_id', 'user_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('coupon_usages');
    }
};
