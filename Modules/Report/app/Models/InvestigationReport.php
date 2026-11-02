<?php

namespace Modules\Report\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Modules\Grievance\Models\Grievance;

class InvestigationReport extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'grievance_id',
        'reference_no',
        'complainant_name',
        'investigating_officer_name',
        'report_date',
        'grievance_details',
        'investigation_process',
        'review_details',
        'finding',
        'proposed_resolution',
        'created_by',
        'updated_by',
    ];

    protected function casts(): array
    {
        return ['report_date' => 'date:Y-m-d'];
    }

    public function grievance(): BelongsTo
    {
        return $this->belongsTo(Grievance::class);
    }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function updatedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }
}
