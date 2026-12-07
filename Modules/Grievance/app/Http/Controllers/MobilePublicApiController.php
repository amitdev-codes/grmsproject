<?php

namespace Modules\Grievance\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Modules\Master\Models\Project;
use Modules\Frontend\Services\PublicAnalyticsService;
use Modules\Grievance\DataTransferObjects\GrievanceIntakeData;
use Modules\Grievance\Http\Requests\StorePublicGrievanceRequest;
use Modules\Grievance\Http\Requests\TrackGrievanceRequest;
use Modules\Grievance\Http\Resources\DistrictResource;
use Modules\Grievance\Http\Resources\DivisionResource;
use Modules\Grievance\Http\Resources\GrievanceCategoryResource;
use Modules\Grievance\Http\Resources\GrievanceTrackingResource;
use Modules\Grievance\Jobs\SubmitGrievanceJob;
use Modules\Grievance\Models\GrievanceCategory;
use Modules\Grievance\Services\GrievanceIntakeSecurityService;
use Modules\Grievance\Services\GrievanceRegistrationService;
use Modules\Master\Models\District;
use Modules\Master\Models\Division;
use Modules\Setting\Models\ApplicationSetting;
use OpenApi\Attributes as OA;

class MobilePublicApiController extends Controller
{
    public function __construct(
        protected PublicAnalyticsService $analytics,
        protected GrievanceRegistrationService $grievances,
        protected GrievanceIntakeSecurityService $security,
    ) {}

    #[OA\Get(
        path: '/mobile/captcha',
        summary: 'Get a mobile grievance-lodging captcha challenge',
        tags: ['Mobile App'],
        responses: [
            new OA\Response(response: 200, description: 'Cloudflare site key or a one-use local math challenge.', content: new OA\JsonContent(ref: '#/components/schemas/MobileCaptchaResponse')),
        ],
    )]
    public function captcha(): JsonResponse
    {
        $settings = $this->security->settings();

        if ($settings->captcha_provider === 'cloudflare_turnstile') {
            return response()->json([
                'provider' => 'cloudflare_turnstile',
                'site_key' => $settings->cloudflare_site_key,
            ]);
        }

        return response()->json($this->security->issueLocalChallenge());
    }

    #[OA\Get(
        path: '/mobile/landing',
        summary: 'Get mobile landing page data',
        tags: ['Mobile App'],
        responses: [
            new OA\Response(
                response: 200,
                description: 'Public landing page statistics and grievance reference data.',
                content: new OA\JsonContent(ref: '#/components/schemas/MobileLandingResponse'),
            ),
        ],
    )]
    public function landing(Request $request): JsonResponse
    {
        $settings = ApplicationSetting::query()->first();

        return response()->json([
            'data' => [
                'application_name' => $settings?->project_name ?? config('app.name'),
                'tagline' => $settings?->tagline,
                'reports' => $this->analytics->landingData(),
                'categories' => GrievanceCategoryResource::collection(
                    GrievanceCategory::active()->orderBy('sort_order')->get(),
                )->resolve($request),
                'districts' => DistrictResource::collection(
                    District::query()->with('division')->orderBy('name')->get(),
                )->resolve($request),
                'divisions' => DivisionResource::collection(
                    Division::query()->with('districts:id,name,division_id')->orderBy('name')->get(),
                )->resolve($request),
            ],
        ]);
    }

    #[OA\Get(
        path: '/mobile/reports/summary',
        summary: 'Get public grievance summary report',
        tags: ['Mobile App'],
        responses: [
            new OA\Response(
                response: 200,
                description: 'Public aggregate counts, status summary, and monthly totals.',
                content: new OA\JsonContent(ref: '#/components/schemas/MobileChartSummaryResponse'),
            ),
        ],
    )]
    public function reportSummary(): JsonResponse
    {
        return response()->json([
            'data' => [
                'year' => now()->year,
                ...$this->analytics->landingData(),
            ],
        ]);
    }

    #[OA\Get(
        path: '/mobile/projects',
        summary: 'List projects that can be linked to a mobile grievance',
        tags: ['Mobile App'],
        parameters: [
            new OA\Parameter(name: 'district_id', in: 'query', required: false, schema: new OA\Schema(type: 'integer')),
            new OA\Parameter(name: 'division_id', in: 'query', required: false, schema: new OA\Schema(type: 'integer')),
            new OA\Parameter(name: 'search', in: 'query', required: false, schema: new OA\Schema(type: 'string', maxLength: 100)),
            new OA\Parameter(name: 'page', in: 'query', required: false, schema: new OA\Schema(type: 'integer', minimum: 1)),
            new OA\Parameter(name: 'per_page', in: 'query', required: false, schema: new OA\Schema(type: 'integer', minimum: 1, maximum: 100, default: 50)),
        ],
        responses: [new OA\Response(response: 200, description: 'Paginated public project options.', content: new OA\JsonContent(ref: '#/components/schemas/MobileProjectListResponse'))],
    )]
    public function projects(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'district_id' => ['nullable', 'integer', 'exists:districts,id'],
            'division_id' => ['nullable', 'integer', 'exists:divisions,id'],
            'search' => ['nullable', 'string', 'max:100'],
            'page' => ['nullable', 'integer', 'min:1'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $projects = Project::query()
            ->with(['district:id,name', 'division:id,name', 'projectType:id,name'])
            ->when($filters['district_id'] ?? null, fn ($query, $id) => $query->where('district_id', $id))
            ->when($filters['division_id'] ?? null, fn ($query, $id) => $query->where('division_id', $id))
            ->when($filters['search'] ?? null, fn ($query, $search) => $query->where('title', 'like', '%'.$search.'%'))
            ->orderBy('title')
            ->paginate($filters['per_page'] ?? 50)
            ->through(fn (Project $project) => [
                'id' => $project->id,
                'title' => $project->title,
                'code' => $project->code,
                'district_id' => $project->district_id,
                'district_name' => $project->district?->name,
                'division_id' => $project->division_id,
                'division_name' => $project->division?->name,
                'project_type' => $project->projectType?->name,
            ]);

        return response()->json([
            'data' => $projects->items(),
            'meta' => [
                'current_page' => $projects->currentPage(),
                'last_page' => $projects->lastPage(),
                'per_page' => $projects->perPage(),
                'total' => $projects->total(),
            ],
        ]);
    }

    #[OA\Post(
        path: '/mobile/grievances',
        summary: 'Lodge a grievance from the mobile app',
        description: 'Use category_id and district_id from the public reference endpoints. is_anonymous, is_previously_lodged, informal_resolution_attempted, lodged_with_other_agency, complainant_acknowledged, and complainant_signature_date are required. Set complainant_acknowledged to true. For a named complainant, provide complainant_title, complainant_first_name, complainant_address, and at least one of contact_phone, complainant_mobile_phone, or contact_email. If informal_resolution_attempted, is_previously_lodged, or lodged_with_other_agency is true, provide the corresponding details field. Get a fresh captcha challenge first. Evidence files are optional: up to five files, 20 MB each, in the supported image, document, audio, and video formats.',
        requestBody: new OA\RequestBody(
            required: true,
            content: [
                new OA\MediaType(
                    mediaType: 'multipart/form-data',
                    schema: new OA\Schema(ref: '#/components/schemas/MobileLodgeMultipartRequest'),
                ),
                new OA\MediaType(
                    mediaType: 'application/json',
                    schema: new OA\Schema(ref: '#/components/schemas/MobileLodgeJsonRequest'),
                ),
            ],
        ),
        tags: ['Mobile App'],
        responses: [
            new OA\Response(
                response: 201,
                description: 'Grievance received. Keep the tracking number to check its status; a formal reference is assigned after screening.',
                content: new OA\JsonContent(ref: '#/components/schemas/MobileLodgeResponse'),
            ),
            new OA\Response(response: 422, description: 'The submitted grievance data is invalid.'),
            new OA\Response(response: 409, description: 'A matching grievance was already lodged within the duplicate-check window.'),
            new OA\Response(response: 429, description: 'The public submission rate limit was exceeded.'),
        ],
    )]
    public function lodge(StorePublicGrievanceRequest $request): JsonResponse
    {
        if (! $this->security->verifyMobileCaptcha(
            $request->validated('captcha_token'),
            $request->input('captcha_challenge_id'),
            $request->input('captcha_answer'),
            (string) $request->ip(),
        )) {
            throw ValidationException::withMessages([
                'captcha_token' => 'Captcha verification failed. Please try again.',
            ]);
        }

        $data = GrievanceIntakeData::fromMobileApi(
            $request->safe()->except(['attachments', 'captcha_token', 'captcha_challenge_id', 'captcha_answer']),
            $request->file('attachments', []),
            $request->ip(),
        );

        if ($this->grievances->findRecentPublicDuplicate($data)) {
            return response()->json([
                'message' => 'A matching grievance was recently submitted. Please track your existing grievance instead.',
            ], 409);
        }

        $grievance = $this->grievances->submitQuick($data);
        SubmitGrievanceJob::dispatchSync($grievance->id);

        return response()->json([
            'data' => [
                'tracking_number' => $grievance->tracking_no,
                'reference_number' => $grievance->reference_no,
                'status' => $grievance->fresh()->status,
                'sla_due_at' => $grievance->sla_due_at?->toIso8601String(),
                'tracking_endpoint' => url('/api/v1/mobile/grievances/track'),
            ],
        ], 201);
    }

    #[OA\Post(
        path: '/mobile/grievances/track',
        summary: 'Track a grievance',
        description: 'Send tracking details in the request body so contact information is not exposed in URL logs. A non-anonymous grievance requires the complainant phone number or email used when lodging it. Use the tracking number immediately after lodging; the formal reference can also be used after registration.',
        tags: ['Mobile App'],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(ref: '#/components/schemas/MobileTrackRequest'),
        ),
        responses: [
            new OA\Response(
                response: 200,
                description: 'Current grievance status and status history.',
                content: new OA\JsonContent(ref: '#/components/schemas/MobileTrackingResponse'),
            ),
            new OA\Response(response: 404, description: 'Grievance not found or contact verification failed.'),
        ],
    )]
    public function track(TrackGrievanceRequest $request): JsonResponse
    {
        $grievance = $this->grievances->track(
            $request->validated('ref'),
            $request->validated('contact'),
        );

        if (! $grievance) {
            return response()->json(['message' => 'Grievance not found.'], 404);
        }

        return response()->json([
            'data' => (new GrievanceTrackingResource($grievance))->resolve($request),
        ]);
    }
}
