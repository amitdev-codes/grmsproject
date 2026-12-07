<?php

namespace Modules\Grievance\Models;

use App\Models\Concerns\HasPublicUlid;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;
use Modules\Master\Models\District;
use Modules\Master\Models\Division;
use Modules\Master\Models\Project;
use Modules\Master\Models\Section;
use OwenIt\Auditing\Auditable as AuditableTrait;
use OwenIt\Auditing\Contracts\Auditable;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;
use Spatie\MediaLibrary\MediaCollections\Models\Media;

/**
 * @property string $description
 * @property string|null $location_description
 * @property Carbon|null $incident_date
 * @property float|string|null $latitude
 * @property float|string|null $longitude
 * @property float|null $distance_m
 * @property list<int>|null $possible_duplicate_ids
 */
class Grievance extends Model implements Auditable, HasMedia
{
    use AuditableTrait;
    use HasPublicUlid;
    use InteractsWithMedia, SoftDeletes;

    public const string STATUS_SUBMITTED = 'submitted';

    public const string MEDIA_COLLECTION = 'attachments';

    protected static function booted(): void
    {
        static::creating(function (self $grievance): void {
            if (! $grievance->tracking_no) {
                do {
                    $grievance->tracking_no = 'TRK-'.strtoupper(Str::random(15));
                } while (static::query()->where('tracking_no', $grievance->tracking_no)->exists());
            }

            if ($grievance->reference_no && ! $grievance->formally_registered_at) {
                $grievance->formally_registered_at = now();
                $grievance->formally_registered_by ??= $grievance->registered_by;
            }
        });
    }

    protected $fillable = [
        'reference_no', 'tracking_no', 'grievance_category_id', 'channel_id', 'district_id',
        'division_id', 'section_id', 'assigned_officer_id',
        'current_workflow_step_id',
        'complainant_id', 'complainant_name', 'complainant_phone', 'complainant_email',
        'complainant_title', 'complainant_first_name', 'complainant_surname',
        'complainant_address', 'complainant_postcode', 'complainant_mobile_phone',
        'preferred_contact_method', 'informal_resolution_attempted',
        'informal_resolution_details', 'previous_grievance_details',
        'lodged_with_other_agency', 'other_agency_name', 'incident_date',
        'people_involved', 'requested_resolution',
        'is_anonymous', 'description', 'location_description', 'metadata',
        'raw_payload', 'ussd_session_id', 'status', 'priority',
        'registered_by', 'acknowledged_at', 'sla_due_at', 'satisfaction_rating',
        'complainant_satisfaction', 'complainant_satisfaction_at',
        'complainant_acknowledged', 'complainant_acknowledged_at',
        'complainant_signature_name', 'complainant_signature_date',
        'formally_registered_at', 'formally_registered_by',
        'project_id', 'source_grievance_id', 'is_previously_lodged', 'is_previously_finalized',
        'latitude', 'longitude', 'location_accuracy_meters', 'preferred_language',
        'grievance_sla_policy_id', 'first_response_due_at', 'resolution_due_at',
        'closed_by', 'closed_reason', 'closed_at', 'tracking_access_expires_at', 'tracking_access_revoked_at',
        'ai_suggested_category_id', 'ai_confidence',
        'public_duplicate_fingerprint',
        'possible_duplicate_ids',
    ];

    protected function casts(): array
    {
        return [
            'is_anonymous' => 'boolean',
            'is_previously_lodged' => 'boolean',
            'informal_resolution_attempted' => 'boolean',
            'lodged_with_other_agency' => 'boolean',
            'is_previously_lodged' => 'boolean',
            'incident_date' => 'date:Y-m-d',
            'metadata' => 'array',
            'possible_duplicate_ids' => 'array',
            'raw_payload' => 'array',
            'acknowledged_at' => 'datetime',
            'complainant_acknowledged' => 'boolean',
            'complainant_acknowledged_at' => 'datetime',
            'complainant_satisfaction_at' => 'datetime',
            'complainant_signature_date' => 'date:Y-m-d',
            'formally_registered_at' => 'datetime',
            'sla_due_at' => 'datetime',
            'first_response_due_at' => 'datetime',
            'resolution_due_at' => 'datetime',
            'closed_at' => 'datetime',
            'ai_confidence' => 'float',
        ];
    }

    public function getDisplayNumberAttribute(): string
    {
        return $this->reference_no ?: $this->tracking_no;
    }

    public function registerMediaCollections(): void
    {
        $this->addMediaCollection(self::MEDIA_COLLECTION)
            ->acceptsMimeTypes([
                'image/jpeg', 'image/png', 'image/webp',
                'application/pdf',
                'application/msword',
                'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                'video/mp4', 'video/quicktime',
                'audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/x-m4a',
            ]);
    }

    public function messages(): HasMany
    {
        return $this->hasMany(GrievanceMessage::class);
    }

    public function registerMediaConversions(?Media $media = null): void
    {
        $this->addMediaConversion('thumb')
            ->width(300)->height(300)
            ->performOnCollections(self::MEDIA_COLLECTION)
            ->nonQueued();
    }

    /** @return BelongsTo<GrievanceCategory, $this> */
    public function category(): BelongsTo
    {
        return $this->belongsTo(GrievanceCategory::class, 'grievance_category_id');
    }

    public function channel(): BelongsTo
    {
        return $this->belongsTo(GrievanceChannel::class);
    }

    /** @return BelongsTo<District, $this> */
    public function district(): BelongsTo
    {
        return $this->belongsTo(District::class);
    }

    public function division(): BelongsTo
    {
        return $this->belongsTo(Division::class);
    }

    public function section(): BelongsTo
    {
        return $this->belongsTo(Section::class);
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function sourceGrievance(): BelongsTo
    {
        return $this->belongsTo(self::class, 'source_grievance_id');
    }

    public function assignedOfficer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_officer_id');
    }

    public function complainant(): BelongsTo
    {
        return $this->belongsTo(User::class, 'complainant_id');
    }

    public function registeredBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'registered_by');
    }

    public function statusHistories(): HasMany
    {
        return $this->hasMany(GrievanceStatusHistory::class);
    }

    public function currentWorkflowStep(): BelongsTo
    {
        return $this->belongsTo(GrievanceWorkflowStep::class, 'current_workflow_step_id');
    }

    public function workflowActions(): HasMany
    {
        return $this->hasMany(GrievanceWorkflowAction::class);
    }

    public function resolutions(): HasMany
    {
        return $this->hasMany(Resolution::class);
    }

    /** @return HasOne<GrievanceCaseManagement, $this> */
    public function caseManagement(): HasOne
    {
        return $this->hasOne(GrievanceCaseManagement::class);
    }

    /** @return HasMany<GrievanceDelayNotice, $this> */
    public function delayNotices(): HasMany
    {
        return $this->hasMany(GrievanceDelayNotice::class);
    }
}
