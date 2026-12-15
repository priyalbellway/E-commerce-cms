<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Spatie\Permission\Traits\HasRoles;
use Illuminate\Database\Eloquent\Relations\HasMany;
use App\Models\CouponUsage;
use App\Models\Wishlist;


#[Fillable([
    'name',
    'email',
    'password',
    'google_id',
    'phone',
    'profile_image',
    'date_of_birth',
    'gender',
])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
  use HasApiTokens, HasFactory, HasRoles, Notifiable;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */

       // Customer has many cart items
public function cartItems(): HasMany
{
    return $this->hasMany(CartItem::class);
}


// Customer coupon usage records
public function couponUsages(): HasMany
{
    return $this->hasMany(CouponUsage::class);
}

// Customer has many wishlist items
public function wishlists(): HasMany
{
    return $this->hasMany(Wishlist::class);
}

public function addresses(): HasMany
{
    return $this->hasMany(CustomerAddress::class);
}

// Customer has many orders
public function orders
(): HasMany
{
    return $this->hasMany(Order::class);
}
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }
}
