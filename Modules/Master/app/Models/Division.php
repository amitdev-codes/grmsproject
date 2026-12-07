<?php

namespace Modules\Master\Models;

use App\Models\Concerns\HasPublicUlid;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Division extends Model
{
    use HasPublicUlid, SoftDeletes;
    protected $table = 'divisions';
    protected $fillable = [
        'code',
        'name',
        'name_st',
        'description',
    ];

    public function sections(): HasMany
    {
        return $this->hasMany(Section::class);
    }

    public function districts(): HasMany
    {
        return $this->hasMany(District::class);
    }

    public function grievances(): HasMany
    {
        return $this->hasMany(\Modules\Grievance\Models\Grievance::class, 'division_id');
    }
}
