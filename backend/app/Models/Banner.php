<?php

namespace App\Models;


use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Banner extends Model
{
    protected $fillable = [
        'name',
        'image',
        'heading',
        'description',
        'button_text',
        'button_link',
        'placement_key',
        'display_type',
        'sort_order',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'sort_order' => 'integer',
    ];

    public function images(): HasMany
    {
        return $this->hasMany(BannerImage::class)
            ->orderBy('sort_order')
            ->orderBy('id');
    }
}


