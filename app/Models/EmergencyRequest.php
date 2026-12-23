<?php

namespace App\Models;

use App\Services\UrgencyCalculator;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class EmergencyRequest extends Model
{
    protected $fillable = [
        'ticket_code', 'title', 'category', 'disaster_type', 'reporter_name',
        'reporter_phone', 'district', 'unit_name', 'lead_agency', 'supporting_agencies',
        'address', 'severity', 'affected_people', 'vulnerable_groups',
        'requested_resource_id', 'requested_qty', 'description',
        'urgency_level', 'urgency_score', 'urgency_reasons', 'sla_hours', 'due_at',
        'status', 'assigned_team', 'evidence_photo_path', 'evidence_note',
        'evidence_uploaded_by', 'evidence_uploaded_at', 'rejection_reason',
    ];

    protected $casts = [
        'vulnerable_groups' => 'array',
        'supporting_agencies' => 'array',
        'urgency_reasons' => 'array',
        'affected_people' => 'integer',
        'requested_qty' => 'integer',
        'urgency_score' => 'integer',
        'sla_hours' => 'integer',
        'due_at' => 'datetime',
        'evidence_uploaded_at' => 'datetime',
    ];

    public function requestedResource(): BelongsTo
    {
        return $this->belongsTo(Resource::class, 'requested_resource_id');
    }

    public function auditLogs(): HasMany
    {
        return $this->hasMany(RequestAuditLog::class)->orderBy('created_at')->orderBy('id');
    }

    /** Bentuk JSON sama seperti prototype Express agar frontend bisa dipakai ulang. */
    public function toApiArray(bool $maskPublic = false): array
    {
        $urgency = UrgencyCalculator::calculateUrgency(
            $this->category, $this->affected_people, $this->vulnerable_groups ?? [], $this->severity
        );
        // Skor/level/SLA tersimpan yang dipakai (hasil hitung server saat dibuat).
        $urgency['score'] = $this->urgency_score;
        $urgency['level'] = $this->urgency_level;
        $urgency['label'] = ['KRITIS' => 'Kritis', 'TINGGI' => 'Tinggi', 'SEDANG' => 'Sedang'][$this->urgency_level] ?? $this->urgency_level;
        $urgency['slaHours'] = $this->sla_hours;
        if ($this->urgency_reasons) {
            $urgency['reasons'] = $this->urgency_reasons;
        }

        $resource = $this->relationLoaded('requestedResource') ? $this->requestedResource : null;

        return [
            'id' => $this->ticket_code,
            'title' => $this->title,
            'category' => $this->category,
            'disasterType' => $this->disaster_type,
            'district' => $this->district,
            'unitName' => $this->unit_name,
            'leadAgency' => $this->lead_agency,
            'supportingAgencies' => $this->supporting_agencies ?? [],
            'address' => $this->address,
            'reporterName' => $maskPublic ? UrgencyCalculator::maskName($this->reporter_name) : $this->reporter_name,
            'reporterPhone' => $maskPublic ? UrgencyCalculator::maskPhone($this->reporter_phone) : $this->reporter_phone,
            'affectedCount' => $this->affected_people,
            'vulnerableGroups' => $this->vulnerable_groups ?? [],
            'severity' => $this->severity,
            'description' => $this->description,
            'resourceRequest' => $resource ? [
                'resourceId' => $resource->code,
                'resourceName' => $resource->name,
                'quantity' => $this->requested_qty,
                'unit' => $resource->unit,
            ] : null,
            'urgency' => $urgency,
            'sla' => UrgencyCalculator::getSlaInfo($this->created_at, $this->sla_hours, $this->status),
            'dueAt' => $this->due_at?->toISOString(),
            'status' => $this->status,
            'assignedTeam' => $this->assigned_team,
            'createdAt' => $this->created_at?->toISOString(),
            'updatedAt' => $this->updated_at?->toISOString(),
            'evidence' => $this->evidence_photo_path ? [
                'imageUrl' => $this->evidence_photo_path,
                'caption' => $this->evidence_note,
                'uploadedBy' => $this->evidence_uploaded_by,
                'uploadedAt' => $this->evidence_uploaded_at?->toISOString(),
            ] : null,
            'auditTrail' => $this->relationLoaded('auditLogs')
                ? $this->auditLogs->map(fn ($log) => $log->toApiArray())->all()
                : [],
            'privacyMasked' => $maskPublic,
        ];
    }
}
