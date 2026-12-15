<?php

namespace App\Models;


use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ProductVariant extends Model
{
    protected $fillable = [
        'product_id',
        'sku',
        'color',
        'design',
        'mrp',
        'discount',
        'price',
        'stock',
        'status',
    ];

    protected $casts = [
        'mrp' => 'decimal:2',
        'discount' => 'decimal:2',
        'price' => 'decimal:2',
        'stock' => 'integer',
        'status' => 'boolean',
    ];

    // Parent product relationship
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    // Variant images relationship
    public function images(): HasMany
    {
        return $this->hasMany(ProductImage::class);
    }

    // Variant has many cart items
public function cartItems(): HasMany
{
    return $this->hasMany(CartItem::class, 'product_variant_id');
}

// Variant has many order items
public function orderItems(): HasMany
{
    return $this->hasMany(OrderItem::class, 'product_variant_id');
}
}

