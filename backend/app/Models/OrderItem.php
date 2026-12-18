<?php

namespace App\Models;



use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrderItem extends Model
{
    protected $fillable = [
        'order_id',
        'cart_item_id',
        'product_id',
        'product_variant_id',
        'product_name',
        'variant_details',
        'sku',
        'quantity',
        'unit_price',
        'total_price',
        'gst_rate',
        'tax_amount',
    ];

    protected function casts(): array
    {
        return [
            'variant_details' => 'array',
            'quantity' => 'integer',
            'unit_price' => 'decimal:2',
            'total_price' => 'decimal:2',
            'gst_rate' => 'decimal:2',
            'tax_amount' => 'decimal:2',
        ];
    }

    // Order item belongs to one order
    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    // Order item belongs to one original cart item
    public function cartItem(): BelongsTo
    {
        return $this->belongsTo(CartItem::class, 'cart_item_id');
    }

    // Order item belongs to one product
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    // Order item may belong to one product variant
    public function variant(): BelongsTo
    {
        return $this->belongsTo(ProductVariant::class, 'product_variant_id');
    }
}
