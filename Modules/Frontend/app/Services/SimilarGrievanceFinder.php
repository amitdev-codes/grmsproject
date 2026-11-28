<?php

namespace Modules\Frontend\Services;

use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
use Modules\Grievance\Models\Grievance;

class SimilarGrievanceFinder
{
    public function __construct(private DuplicateJudge $judge) {}

    /**
     * Step 1 (database): narrow to a handful of real candidates.
     * Step 2 (AI, only with consent and only if candidates exist): confirm which are true duplicates.
     * If the AI is off, fails, or consent is missing, a rule-based score is used instead.
     *
     * @param  array<string, mixed>  $input
     * @return Collection<int, Grievance>
     */
    public function find(array $input, bool $aiConsent): Collection
    {
        if (! config('grievances.duplicate_check.enabled')) {
            return collect();
        }

        $input['category_id'] = (int) ($input['category_id'] ?? $input['grievance_category_id'] ?? 0);
        $input['district_id'] = isset($input['district_id']) ? (int) $input['district_id'] : null;
        $input['latitude'] = is_numeric($input['latitude'] ?? null) ? (float) $input['latitude'] : null;
        $input['longitude'] = is_numeric($input['longitude'] ?? null) ? (float) $input['longitude'] : null;

        $cfg = config('grievances.duplicate_check');
        $key = 'dupcheck:'.md5(json_encode([
            $input['category_id'], $input['district_id'] ?? null, $input['description'] ?? '',
            $input['location_description'] ?? '', $input['incident_date'] ?? null,
            $input['latitude'] ?? null, $input['longitude'] ?? null, $aiConsent,
        ], JSON_THROW_ON_ERROR));

        $ids = Cache::remember($key, now()->addMinutes($cfg['cache_minutes']), function () use ($input, $aiConsent, $cfg) {
            $candidates = $this->candidates($input, $cfg);

            if ($candidates->isEmpty()) {
                return [];
            }

            $matches = null;

            if ($aiConsent && $cfg['ai']['enabled'] && config('services.gemini.key')) {
                try {
                    $matches = $this->judge->judge($input, $candidates);
                } catch (\Throwable $e) {
                    report($e); // fall back to rules below
                }
            }

            return ($matches ?? $this->byRules($input, $candidates, $cfg))->pluck('id')->all();
        });

        return $ids === []
            ? collect()
            : Grievance::with(['category:id,name_en', 'district:id,name'])->whereIn('id', $ids)->get();
    }

    /**
     * @param  array<string, mixed>  $input
     * @param  array<string, mixed>  $cfg
     * @return Collection<int, Grievance>
     */
    private function candidates(array $input, array $cfg): Collection
    {
        $q = Grievance::query()
            ->with(['category:id,name_en', 'district:id,name'])
            ->where('district_id', $input['district_id'] ?? null)
            ->where('grievance_category_id', $input['category_id'])
            ->where('status', '!=', 'rejected')
            ->where('created_at', '>=', now()->subDays($cfg['window_days']));

        $lat = $input['latitude'] ?? null;
        $lng = $input['longitude'] ?? null;

        $candidates = $q->latest()->limit($cfg['max_candidates'])->get();

        if (is_numeric($lat) && is_numeric($lng)) {
            $candidates->each(function (Grievance $grievance) use ($lat, $lng): void {
                if (is_numeric($grievance->latitude) && is_numeric($grievance->longitude)) {
                    $grievance->setAttribute(
                        'distance_m',
                        $this->distanceInMeters((float) $lat, (float) $lng, (float) $grievance->latitude, (float) $grievance->longitude),
                    );
                }
            });

            return $candidates->sortBy(fn (Grievance $grievance) => $grievance->distance_m ?? PHP_FLOAT_MAX)->values();
        }

        return $candidates;
    }

    private function distanceInMeters(float $latitude, float $longitude, float $otherLatitude, float $otherLongitude): float
    {
        $latitudeDelta = deg2rad($otherLatitude - $latitude);
        $longitudeDelta = deg2rad($otherLongitude - $longitude);
        $a = sin($latitudeDelta / 2) ** 2
            + cos(deg2rad($latitude)) * cos(deg2rad($otherLatitude)) * sin($longitudeDelta / 2) ** 2;

        return 6_371_000 * 2 * atan2(sqrt(min(1, $a)), sqrt(max(0, 1 - $a)));
    }

    /** Fallback scoring: at least two of four signals must agree. */
    /**
     * @param  array<string, mixed>  $input
     * @param  Collection<int, Grievance>  $candidates
     * @param  array<string, mixed>  $cfg
     * @return Collection<int, Grievance>
     */
    private function byRules(array $input, Collection $candidates, array $cfg): Collection
    {
        return $candidates->filter(function (Grievance $g) use ($input, $cfg) {
            $score = 0;

            if (isset($g->distance_m) && $g->distance_m <= $cfg['radius_meters']) {
                $score++;
            }

            similar_text(mb_strtolower($input['location_description'] ?? ''), mb_strtolower((string) $g->location_description), $loc);
            if (! empty($input['location_description']) && $loc >= 60) {
                $score++;
            }

            if (! empty($input['incident_date']) && $g->incident_date
                && Carbon::parse($input['incident_date'])->diffInDays($g->incident_date, true) <= $cfg['date_tolerance']) {
                $score++;
            }

            similar_text(mb_strtolower($input['description'] ?? ''), mb_strtolower((string) $g->description), $desc);
            if ($desc >= 45) {
                $score++;
            }

            return $score >= 2;
        })->values();
    }
}
