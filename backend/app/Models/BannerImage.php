<?php

namespace App\Models;


use Illuminate\Database\Eloquent\Model;

class BannerImage extends Model
{
    protected $fillable = [
        'banner_id',
        'image',
        'sort_order',
    ];

    protected $casts = [
        'sort_order' => 'integer',
    ];

    public function banner()
    {
        return $this->belongsTo(Banner::class);
    }
}
