
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('product_variants', function (Blueprint $table) {
            $table->id();

            // Parent product relationship
            $table->foreignId('product_id')
                ->constrained()
                ->cascadeOnDelete();

            // Variant identification
            $table->string('sku')->unique();

            // Variant attributes
            $table->string('color')->nullable();
            $table->string('design')->nullable();

            // Variant-specific pricing
            $table->decimal('mrp', 10, 2);
            $table->decimal('discount', 5, 2)->default(0);
            $table->decimal('price', 10, 2);

            // Variant-specific inventory
            $table->unsignedInteger('stock')->default(0);

            // Variant availability
            $table->boolean('status')->default(true);

            $table->timestamps();

            $table->index(['product_id', 'color', 'design']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('product_variants');
    }
};
