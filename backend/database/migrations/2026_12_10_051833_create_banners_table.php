
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('banners', function (Blueprint $table) {
            $table->id();

            // Basic banner information
            $table->string('name');
            $table->string('image');

            // Banner content
            $table->string('heading')->nullable();
            $table->text('description')->nullable();
            $table->string('button_text')->nullable();
            $table->string('button_link')->nullable();

            // Website placement
            $table->string('placement_key', 100);

            // Single banner or slideshow
            $table->string('display_type', 20)->default('single');

            // Display sequence
            $table->unsignedInteger('sort_order')->default(0);

            // Active / Inactive
            $table->boolean('is_active')->default(true);

            $table->timestamps();

            // Indexes for frontend filtering
            $table->index(
                ['placement_key', 'is_active', 'sort_order'],
                'banners_placement_active_order_index'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('banners');
    }
};
