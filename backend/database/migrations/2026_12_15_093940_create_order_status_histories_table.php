
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('order_status_histories', function (Blueprint $table) {
            $table->id();

            // Related Order
            $table->foreignId('order_id')   
                ->constrained('orders')
                ->cascadeOnDelete();

            // Previous and New Status
            $table->string('old_status')->nullable();
            $table->string('new_status');

            // User who changed the status (Admin or System)
            $table->foreignId('changed_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            // Additional Information
            $table->text('note')->nullable();

            $table->timestamps();

            // Index
            $table->index('new_status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('order_status_histories');
    }
};
