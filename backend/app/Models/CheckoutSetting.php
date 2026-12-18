<?php

namespace App\Models;



use Illuminate\Database\Eloquent\Model;

class CheckoutSetting extends Model
{
    protected $fillable = [
        'shipping_charge',
    ];

    protected function casts(): array
    {
        return [
            'shipping_charge' => 'decimal:2',
        ];
    }
}
