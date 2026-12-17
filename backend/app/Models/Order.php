<?php

namespace App\Models;


use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;

class Order extends Model
{
    protected $fillable = [
        // Customer Information
        'user_id',
        'order_number',
        'address_snapshot',

        // Order Price Details
        'subtotal',
        'shipping_charge',
        'discount',
        'coupon_id',
        'coupon_code',
        'tax_amount',
        'total_amount',
        'currency',

        // Payment Information
        'payment_method',
        'payment_status',

        // Order Status
        'order_status',
        'notes',

        'stock_deducted',
        'stock_restored',

        // Cancellation Information
        'cancellation_reason',
        'cancellation_status',
        'cancellation_requested_at',
        'cancellation_reviewed_by',
        'cancellation_reviewed_at',
        'cancellation_admin_note',
    ];

    protected function casts(): array
    {
        return [
            'address_snapshot' => 'array',

            // Price Formatting
            'subtotal' => 'decimal:2',
            'shipping_charge' => 'decimal:2',
            'discount' => 'decimal:2',
            'tax_amount' => 'decimal:2',
            'total_amount' => 'decimal:2',

            // Cancellation Dates
            'cancellation_requested_at' => 'datetime',
            'cancellation_reviewed_at' => 'datetime',

            'stock_deducted' => 'boolean',
            'stock_restored' => 'boolean',
        ];
    }

    // Order belongs to one customer
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    // One order can contain multiple order items
    public function orderItems(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    // One order can have multiple payment attempts
    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

   // One order can have multiple refunds through its payments
public function refunds(): HasManyThrough
{
    return $this->hasManyThrough(
        Refund::class,
        Payment::class,
        'order_id',
        'payment_id',
        'id',
        'id'
    );
}

    // One order can have multiple status history records
    public function statusHistories(): HasMany
    {
        return $this->hasMany(OrderStatusHistory::class);
    }

    // Admin who reviewed the cancellation request
    public function cancellationReviewedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'cancellation_reviewed_by');
    }

    // One order has one invoice
public function invoice(): HasOne
{
    return $this->hasOne(Invoice::class);
}

// Order belongs to one coupon
public function coupon(): BelongsTo
{
    return $this->belongsTo(Coupon::class);
}
}
