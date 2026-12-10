
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('banner_images', function (Blueprint $table) {
            $table->string('heading')->nullable()->after('image');
            $table->text('description')->nullable()->after('heading');
            $table->string('button_text', 100)->nullable()->after('description');
            $table->string('button_link', 2048)->nullable()->after('button_text');
            $table->boolean('is_active')->default(true)->after('button_link');
        });
    }

    public function down(): void
    {
        Schema::table('banner_images', function (Blueprint $table) {
            $table->dropColumn([
                'heading',
                'description',
                'button_text',
                'button_link',
                'is_active',
            ]);
        });
    }
};
