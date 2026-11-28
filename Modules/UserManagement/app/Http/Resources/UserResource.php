<?php

namespace Modules\UserManagement\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'first_name' => $this->first_name,
            'middle_name' => $this->middle_name,
            'last_name' => $this->last_name,
            'full_name' => $this->full_name,
            'email' => $this->email,
            'username' => $this->username,
            'phone' => $this->phone,
            'district_id' => $this->district_id,
            'district' => $this->whenLoaded('district', fn () => $this->district ? [
                'id' => $this->district->id,
                'name' => $this->district->name,
            ] : null),
            'project_id' => $this->project_id,
            'project' => $this->whenLoaded(
                'project',
                fn () => $this->project ? [
                    'id' => $this->project->id,
                    'code' => $this->project->code,
                    'title' => $this->project->title,
                ] : null
            ),
            'email_verified_at' => $this->email_verified_at?->toISOString(),
            'roles' => $this->whenLoaded('roles', fn () => RoleResource::collection($this->roles)->resolve()),
            'role_names' => $this->when(
                $this->relationLoaded('roles'),
                fn () => $this->roles->pluck('name')->toArray()
            ),
            'permissions' => $this->when(
                $this->relationLoaded('roles') && $this->roles->first()?->relationLoaded('permissions'),
                fn () => $this->getAllPermissions()->pluck('name')->unique()->values()
            ),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
