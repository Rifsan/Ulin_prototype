<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RequestAuditLog extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'emergency_request_id', 'actor_name', 'actor_role', 'action',
        'from_status', 'to_status', 'note', 'created_at',
    ];

    protected $casts = ['created_at' => 'datetime'];

    public function emergencyRequest(): BelongsTo
    {
        return $this->belongsTo(EmergencyRequest::class);
    }

    public function toApiArray(): array
    {
        return [
            'id' => 'AUD-'.$this->id,
            'at' => $this->created_at?->toISOString(),
            'actor' => $this->actor_name,
            'role' => $this->actor_role,
            'action' => $this->action,
            'status' => $this->to_status,
            'note' => $this->note,
        ];
    }
}
