<?php

namespace Modules\Grievance\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DivisionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'districts' => $this->whenLoaded('districts', fn () => $this->districts->map(fn ($district) => [
                'id' => $district->id,
                'name' => $district->name,
            ])->values()),
        ];
    }
}
