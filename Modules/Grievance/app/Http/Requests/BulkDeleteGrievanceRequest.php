<?php

namespace Modules\Grievance\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Modules\Grievance\Models\Grievance;

class BulkDeleteGrievanceRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        $ids = $this->input('ids');

        if (! $user?->can('grievances.delete') || ! is_array($ids) || $ids === []) {
            return false;
        }

        return $user->hasAnyRole(['Admin', 'Super Admin']);
    }

    public function rules(): array
    {
        return [
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'exists:grievances,id'],
        ];
    }
}
