<?php

namespace App\Models;


use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Category extends Model
{
    protected $fillable = [
        'name',
        'image',
    ];

    public function products(): HasMany
    {
        return $this->hasMany(Product::class);
    }

    public function subcategoryGroups(): HasMany
    {
        return $this->hasMany(SubcategoryGroup::class);
    }

    // Temporarily keep this for existing subcategory records.
    public function subcategories(): HasMany
    {
        return $this->hasMany(Subcategory::class);
    }
}
