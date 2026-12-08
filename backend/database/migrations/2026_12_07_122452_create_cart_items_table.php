
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cart_items', function (Blueprint $table) {
            $table->id();

            // Customer relationship
            $table->foreignId('user_id')
                ->constrained()
                ->cascadeOnDelete();

            // Product relationship
            $table->foreignId('product_id')
                ->constrained()
                ->cascadeOnDelete();

            // Selected product variant
            $table->foreignId('product_variant_id')
                ->nullable()
                ->constrained('product_variants')
                ->cascadeOnDelete();

            // Product quantity
            $table->unsignedInteger('quantity')->default(1);

            $table->timestamps();

            // Prevent duplicate product + variant entries for same user
            $table->unique(
                ['user_id', 'product_id', 'product_variant_id'],
                'cart_items_user_product_variant_unique'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cart_items');
    }
};
