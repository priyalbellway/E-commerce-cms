<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Product extends Model
{
    protected $fillable = [
        'brand_id',
        'category_id',
        'subcategory_group_id',
        'subcategory_id',
        'name',
        'description',
        'mrp',
        'discount',
        'price',
        'stock',
        'image',
        'status',
    ];

    public function brand(): BelongsTo
    {
        return $this->belongsTo(Brand::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function subcategoryGroup(): BelongsTo
    {
        return $this->belongsTo(SubcategoryGroup::class);
    }

    public function subcategory(): BelongsTo
    {
        return $this->belongsTo(Subcategory::class);
    }
}
