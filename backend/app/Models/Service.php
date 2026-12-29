<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['category_id', 'name', 'is_active'])]
class Service extends Model
{
    public function category(): BelongsTo
    {
        return $this->belongsTo(ServiceCategory::class);
    }

    public function questions(): HasMany
    {
        return $this->hasMany(ServiceQuestion::class);
    }
}
