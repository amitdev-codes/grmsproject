<?php

namespace Modules\Frontend\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Modules\Master\Models\District;

class DistrictFromCoordinatesController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $coordinates = $request->validate([
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
        ]);

        try {
            $response = Http::acceptJson()
                ->withHeaders(['User-Agent' => config('app.name').' public grievance location lookup'])
                ->timeout(8)
                ->get('https://nominatim.openstreetmap.org/reverse', [
                    'format' => 'jsonv2',
                    'lat' => $coordinates['latitude'],
                    'lon' => $coordinates['longitude'],
                    'zoom' => 10,
                    'addressdetails' => 1,
                ]);
        } catch (ConnectionException) {
            return response()->json([
                'message' => 'The district lookup service is unavailable. Your coordinates were saved; please select the district manually.',
            ], 502);
        }

        if (! $response->successful()) {
            return response()->json([
                'message' => 'The district could not be determined from your location.',
            ], 502);
        }

        $address = $response->json('address', []);
        $address = is_array($address) ? $address : [];
        $administrativeAreas = collect([
            $address['county'] ?? null,
            $address['state_district'] ?? null,
            $address['district'] ?? null,
            $address['municipality'] ?? null,
            $address['city_district'] ?? null,
        ])->filter(fn ($area): bool => is_string($area) && $area !== '')
            ->map(fn (string $area): string => $this->normalize($area));

        $district = District::query()
            ->get(['id', 'name'])
            ->first(fn (District $district): bool => $administrativeAreas->contains(
                $this->normalize($district->name),
            ));

        if (! $district) {
            return response()->json([
                'message' => 'Your coordinates were found, but the district could not be identified. Please select it manually.',
            ], 404);
        }

        return response()->json([
            'data' => [
                'district_id' => $district->id,
                'district_name' => $district->name,
            ],
        ]);
    }

    private function normalize(string $name): string
    {
        $name = preg_replace('/\s+district$/i', '', trim($name)) ?? trim($name);

        return strtolower(preg_replace('/[^a-z0-9]/i', '', $name) ?? $name);
    }
}
