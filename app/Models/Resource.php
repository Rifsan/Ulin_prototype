<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Resource extends Model
{
    protected $fillable = ['code', 'name', 'unit', 'stock', 'capacity', 'location'];

    protected $casts = ['stock' => 'integer', 'capacity' => 'integer'];

    public function emergencyRequests(): HasMany
    {
        return $this->hasMany(EmergencyRequest::class, 'requested_resource_id');
    }

    /** Bentuk JSON sama seperti prototype Express (id = code). */
    public function toApiArray(): array
    {
        return [
            'id' => $this->code,
            'name' => $this->name,
            'unit' => $this->unit,
            'stock' => $this->stock,
            'capacity' => $this->capacity,
            'location' => $this->location,
            'updatedAt' => $this->updated_at?->toISOString(),
        ];
    }
}
