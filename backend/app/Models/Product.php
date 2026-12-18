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
    'color',
    'design',
    'description',
    'mrp',
    'discount',
    'price',
    'gst_rate',
    'stock',
    'image',
    'status',
    'is_trending',
];

protected $casts = [
    'status' => 'boolean',
    'is_trending' => 'boolean',
    'stock' => 'integer',
    'price' => 'decimal:2',
    'gst_rate' => 'decimal:2',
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

// Product has many order items
public function orderItems(): HasMany
{
    return $this->hasMany(OrderItem::class);
}

}
