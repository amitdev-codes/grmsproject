<?php

namespace Modules\Grievance\Models;

use App\Models\Concerns\HasPublicUlid;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Modules\Grievance\Services\ResolutionDraftSanitizer;

class Resolution extends Model
{
    use HasPublicUlid;

    protected $guarded = ['id'];

    protected $fillable = [
        'grievance_id', 'proposed_by', 'approved_by', 'document_type', 'resolution_text',
        'approved_at', 'complainant_confirmed_at', 'rejected_reason',
    ];

    protected function casts(): array
    {
        return [
            'approved_at' => 'datetime',
            'complainant_confirmed_at' => 'datetime',
        ];
    }

    public function getResolutionTextAttribute(?string $value): string
    {
        return app(ResolutionDraftSanitizer::class)->sanitize($value ?? '');
    }

    public function setResolutionTextAttribute(string $value): void
    {
        $this->attributes['resolution_text'] = app(ResolutionDraftSanitizer::class)
            ->sanitize($value);
    }

    public function grievance(): BelongsTo
    {
        return $this->belongsTo(Grievance::class);
    }

    public function proposedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'proposed_by');
    }

    public function proposedByUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'proposed_by');
    }

    public function approvedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    public function approvedByUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }
}
