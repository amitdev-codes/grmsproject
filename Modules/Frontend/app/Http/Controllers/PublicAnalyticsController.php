<?php

namespace Modules\Frontend\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Modules\Frontend\Services\PublicAnalyticsService;
use OpenApi\Attributes as OA;

class PublicAnalyticsController extends Controller
{
    public function __construct(protected PublicAnalyticsService $service) {}

    #[OA\Get(
        path: '/analytics/summary',
        summary: 'Get public landing-page grievance charts and counts',
        description: 'Returns year-to-date monthly totals, status and category distributions, and all-time district and project summaries. No authentication is required.',
        tags: ['Mobile App'],
        responses: [
            new OA\Response(response: 200, description: 'Public aggregate chart data.', content: new OA\JsonContent(ref: '#/components/schemas/MobileChartSummaryResponse')),
            new OA\Response(response: 429, description: 'Rate limit exceeded.'),
        ],
    )]
    public function summary(): JsonResponse
    {
        return response()->json($this->service->summary());
    }

    public function landingData(): array
    {
        return $this->service->landingData();
    }
}
