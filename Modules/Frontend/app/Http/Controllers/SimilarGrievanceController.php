<?php

namespace Modules\Frontend\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Modules\Frontend\Services\SimilarGrievanceFinder;
use Modules\Grievance\Models\Grievance;

class SimilarGrievanceController extends Controller
{
    public function check(Request $request, SimilarGrievanceFinder $finder): JsonResponse
    {
        $data = $request->validate([
            'category_id' => ['required', 'integer', 'exists:grievance_categories,id'],
            'district_id' => ['required', 'integer', 'exists:districts,id'],
            'description' => ['required', 'string', 'min:20', 'max:5000'],
            'requested_resolution' => ['nullable', 'string', 'max:2000'],
            'location_description' => ['nullable', 'string', 'max:500'],
            'incident_date' => ['nullable', 'date'],
            'latitude' => ['nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180'],
            'metadata' => ['nullable', 'array'],
            'ai_duplicate_check_consent' => ['required', 'boolean'],
        ]);

        $matches = $finder->find($data, (bool) $data['ai_duplicate_check_consent']);

        // Deliberately coarse: enough to recognise the case, nothing about the complainant.
        return response()->json([
            'data' => [
                'matches' => $matches->map(fn (Grievance $g): array => [
                    'category' => $g->category?->name_en,
                    'district' => $g->district?->name,
                    'incident_date' => $g->incident_date?->toDateString(),
                    'location_description' => $g->location_description,
                ])->values(),
            ],
        ]);
    }
}
