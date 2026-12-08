<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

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

    // Product variants relationship
public function variants(): HasMany
{
    return $this->hasMany(ProductVariant::class);
}

// Only common product images (not variant-specific)
public function images(): HasMany
{
    return $this->hasMany(ProductImage::class)
        ->whereNull('product_variant_id');
}

// Product has many cart items
public function cartItems(): HasMany
{
    return $this->hasMany(CartItem::class);
}

}
