<?php

namespace Modules\Grievance\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Rules\ValidCaptcha;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Session;
use Modules\Grievance\DataTransferObjects\GrievanceIntakeData;
use Modules\Grievance\Http\Requests\RateGrievanceRequest;
use Modules\Grievance\Http\Requests\RecordComplainantSatisfactionRequest;
use Modules\Grievance\Http\Requests\StoreGrievanceMessageRequest;
use Modules\Grievance\Http\Requests\StorePublicGrievanceRequest;
use Modules\Grievance\Http\Requests\TrackGrievanceRequest;
use Modules\Grievance\Http\Resources\GrievanceTrackingResource;
use Modules\Grievance\Jobs\SubmitGrievanceJob;
use Modules\Grievance\Models\Grievance;
use Modules\Grievance\Services\GrievanceIntakeSecurityService;
use Modules\Grievance\Services\GrievanceRegistrationService;

class PublicGrievanceController extends Controller
{
    public function __construct(
        protected GrievanceRegistrationService $service,
        protected GrievanceIntakeSecurityService $security,
    ) {}

    public function captcha(): JsonResponse
    {
        $settings = $this->security->settings();

        if ($settings->captcha_provider === 'cloudflare_turnstile') {
            return response()->json([
                'provider' => 'cloudflare_turnstile',
                'site_key' => $settings->cloudflare_site_key,
            ]);
        }

        $left = random_int(2, 9);
        $right = random_int(1, 9);
        Session::put('grievance_captcha_answer', (string) ($left + $right));

        return response()->json(['question' => "What is {$left} + {$right}?"]);
    }

    public function store(StorePublicGrievanceRequest $request): JsonResponse
    {
        $request->validate(['captcha_token' => [new ValidCaptcha]]);

        $intakeData = GrievanceIntakeData::fromPublicWebRequest(
            $request->safe()->except(['attachments', 'captcha_token']),
            $request->file('attachments', []),
            $request->ip(),
        );

        if ($this->service->findRecentPublicDuplicate($intakeData)) {
            return response()->json([
                'message' => 'A matching grievance was recently submitted. Please track your existing grievance instead.',
            ], 409);
        }

        $grievance = $this->service->submitQuick($intakeData);

        // Process now so routing and the responsible-manager notification are
        // created before the submission response is returned. Deployments can
        // move this back to a queue once a worker is guaranteed to be running.
        SubmitGrievanceJob::dispatchSync($grievance->id);

        return response()->json([
            'data' => [
                'tracking_number' => $grievance->tracking_no,
                'reference_number' => $grievance->reference_no,
                'sla_due_at' => $grievance->sla_due_at?->toIso8601String(),
            ],
        ], 201);
    }

    public function track(TrackGrievanceRequest $request): GrievanceTrackingResource|JsonResponse
    {
        $grievance = $this->service->track($request->validated('ref'), $request->validated('contact'));

        if (! $grievance) {
            return response()->json(['message' => 'Not found'], 404);
        }

        return new GrievanceTrackingResource($grievance);
    }

    public function storeMessage(StoreGrievanceMessageRequest $request, Grievance $grievance): JsonResponse
    {
        $message = $this->service->addCitizenMessage($grievance, $request->validated('contact'), $request->validated('body'));

        if (! $message) {
            return response()->json(['message' => 'Unable to add message.'], 422);
        }

        return response()->json([
            'id' => $message->id,
            'sender' => $message->sender,
            'body' => $message->body,
            'created_at' => $message->created_at->toIso8601String(),
        ], 201);
    }

    public function rate(RateGrievanceRequest $request, Grievance $grievance): JsonResponse
    {
        $updated = $this->service->rate($grievance, $request->validated('contact'), $request->validated('satisfaction_rating'));

        if (! $updated) {
            return response()->json(['message' => 'Unable to submit rating.'], 422);
        }

        return response()->json(['satisfaction_rating' => $updated->satisfaction_rating]);
    }

    public function recordSatisfaction(RecordComplainantSatisfactionRequest $request, Grievance $grievance): JsonResponse
    {
        $updated = $this->service->recordComplainantSatisfaction(
            $grievance,
            $request->validated('contact'),
            $request->boolean('satisfied'),
        );

        if (! $updated) {
            return response()->json(['message' => 'Unable to record your response. Check your contact details and grievance status.'], 422);
        }

        return response()->json([
            'satisfaction' => $updated->complainant_satisfaction,
            'recorded_at' => $updated->complainant_satisfaction_at?->toIso8601String(),
        ]);
    }
}
