
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            // Customer Cancellation Details
            $table->text('cancellation_reason')->nullable();

            $table->string('cancellation_status')
                ->nullable();

            $table->timestamp('cancellation_requested_at')
                ->nullable();

            // Admin Review Details
            $table->foreignId('cancellation_reviewed_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->timestamp('cancellation_reviewed_at')
                ->nullable();

            $table->text('cancellation_admin_note')
                ->nullable();

            $table->index('cancellation_status');
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropForeign(['cancellation_reviewed_by']);
            $table->dropIndex(['cancellation_status']);

            $table->dropColumn([
                'cancellation_reason',
                'cancellation_status',
                'cancellation_requested_at',
                'cancellation_reviewed_by',
                'cancellation_reviewed_at',
                'cancellation_admin_note',
            ]);
        });
    }
};
    