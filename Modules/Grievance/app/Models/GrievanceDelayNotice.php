<?php

namespace Modules\Grievance\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class GrievanceDelayNotice extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'grievance_id',
        'created_by',
        'reference_no',
        'investigating_officer_name',
        'complaint_lodged_at',
        'acknowledgement_date',
        'reason',
        'previous_due_at',
        'revised_due_at',
        'communicated_at',
    ];

    protected function casts(): array
    {
        return [
            'complaint_lodged_at' => 'date:Y-m-d',
            'acknowledgement_date' => 'date:Y-m-d',
            'previous_due_at' => 'datetime',
            'revised_due_at' => 'datetime',
            'communicated_at' => 'datetime',
        ];
    }

    public function grievance(): BelongsTo
    {
        return $this->belongsTo(Grievance::class);
    }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
