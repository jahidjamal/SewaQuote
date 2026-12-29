<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['service_id', 'description', 'urgency', 'preferred_date', 'time_slot', 'district', 'municipality', 'ward', 'street'])]
class ServiceRequest extends Model
{
    // Every new request starts with this status
    protected $attributes = ['status' => 'submitted'];

    protected function casts(): array
    {
        return ['preferred_date' => 'date:Y-m-d'];
    }

    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class);
    }

    public function answers(): HasMany
    {
        return $this->hasMany(RequestAnswer::class, 'request_id');
    }
}
