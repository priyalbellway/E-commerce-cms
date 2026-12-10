
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $banners = DB::table('banners')
            ->whereNotNull('image')
            ->where('image', '!=', '')
            ->get();

        foreach ($banners as $banner) {
            DB::table('banner_images')->insertOrIgnore([
                'banner_id' => $banner->id,
                'image' => $banner->image,
                'sort_order' => 0,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }

    public function down(): void
    {
        DB::table('banner_images')->delete();
    }
};
