<?php

namespace App\Models;



use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Subcategory extends Model
{
    protected $fillable = [
        'subcategory_group_id',
        'name',
        'slug',
        'status',
    ];

    protected $casts = [
        'status' => 'boolean',
    ];

    public function subcategoryGroup(): BelongsTo
    {
        return $this->belongsTo(SubcategoryGroup::class);
    }

    public function products(): HasMany
{
    return $this->hasMany(Product::class);
}
}
