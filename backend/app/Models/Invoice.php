<?php

namespace App\Models;


use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Invoice extends Model
{
    protected $fillable = [
        'order_id',
        'invoice_number',
        'invoice_date',
        'billing_snapshot',
        'subtotal',
        'discount',
        'shipping_charge',
        'tax_amount',
        'total_amount',
        'currency',
        'invoice_status',
        'pdf_path',
    ];

    protected function casts(): array
    {
        return [
            'invoice_date' => 'date',
            'billing_snapshot' => 'array',
            'subtotal' => 'decimal:2',
            'discount' => 'decimal:2',
            'shipping_charge' => 'decimal:2',
            'tax_amount' => 'decimal:2',
            'total_amount' => 'decimal:2',
        ];
    }

    // Invoice belongs to one order
    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }
}
