<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use App\Models\Concerns\HasPublicUlid;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Carbon;
use Laravel\Fortify\TwoFactorAuthenticatable;
use Laravel\Sanctum\HasApiTokens;
use Modules\Grievance\Models\Grievance;
use Modules\Master\Models\District;
use Modules\Master\Models\Division;
use Modules\Master\Models\Project;
use Modules\Master\Models\Section;
use Modules\UserManagement\Models\Office;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;
use Spatie\Permission\Traits\HasRoles;

/**
 * @property int $id
 * @property string $name
 * @property string $email
 * @property Carbon|null $email_verified_at
 * @property string $password
 * @property bool $must_change_password
 * @property Carbon|null $password_changed_at
 * @property int $failed_login_attempts
 * @property Carbon|null $locked_at
 * @property string $full_name
 * @property string|null $two_factor_secret
 * @property string|null $two_factor_recovery_codes
 * @property Carbon|null $two_factor_confirmed_at
 * @property string|null $remember_token
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['name', 'first_name', 'middle_name', 'last_name', 'username', 'email', 'phone', 'bio', 'status',
    'office_id', 'district_id', 'division_id', 'section_id', 'project_id',
    'language', 'locale', 'password',
])]

#[Hidden([
    'password',
    'two_factor_secret',
    'two_factor_recovery_codes',
    'remember_token',
    'must_change_password',
    'password_changed_at',
    'failed_login_attempts',
    'locked_at',
])]
class User extends Authenticatable implements HasMedia
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable, TwoFactorAuthenticatable;

    use HasPublicUlid, SoftDeletes;
    use HasRoles;
    use InteractsWithMedia;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'must_change_password' => 'boolean',
            'password_changed_at' => 'datetime',
            'failed_login_attempts' => 'integer',
            'locked_at' => 'datetime',
            'status' => 'boolean',
            'two_factor_confirmed_at' => 'datetime',
            'mfa_enabled' => 'boolean',
            'urls' => 'array',
            'appearance_settings' => 'array',
            'notification_settings' => 'array',
        ];
    }

    protected $appends = ['name', 'full_name', 'role_names', 'avatar_url'];

    protected static function booted(): void
    {
        static::creating(function (User $user): void {
            $user->password_changed_at ??= now();
        });
    }

    public function getNameAttribute(): string
    {
        return $this->getFullNameAttribute();
    }

    public function setNameAttribute(?string $name): void
    {
        $parts = preg_split('/\s+/', trim((string) $name), -1, PREG_SPLIT_NO_EMPTY) ?: [];
        $this->attributes['first_name'] = array_shift($parts) ?? '';
        $this->attributes['last_name'] = count($parts) > 0 ? array_pop($parts) : '';
        $this->attributes['middle_name'] = $parts === [] ? null : implode(' ', $parts);
    }

    public function getFullNameAttribute(): string
    {
        return collect([
            $this->attributes['first_name'] ?? null,
            $this->attributes['middle_name'] ?? null,
            $this->attributes['last_name'] ?? null,
        ])->filter(fn (?string $part): bool => filled($part))->implode(' ');
    }

    public function getRoleNamesAttribute(): string
    {
        return $this->roles->pluck('name')->join(', ');
    }

    public function getAvatarUrlAttribute(): ?string
    {
        // Returns null (not an empty string / broken path) when no avatar
        // has been uploaded, so the frontend can safely fall back to the
        // initials SVG instead of rendering a broken <img>.
        return $this->getFirstMediaUrl('avatar') ?: null;
    }

    public function registerMediaCollections(): void
    {
        $this->addMediaCollection('avatar')->singleFile();
    }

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

    public function office(): BelongsTo
    {
        return $this->belongsTo(Office::class);
    }

    public function assignedGrievances(): HasMany
    {
        return $this->hasMany(Grievance::class, 'assigned_officer_id');
    }
}
