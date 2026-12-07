<?php

namespace Modules\Grievance\Services;

use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Modules\Grievance\Datatable\GrievanceDataTable;
use Modules\Grievance\DataTransferObjects\GrievanceIntakeData;
use Modules\Grievance\Events\GrievanceRegistered;
use Modules\Grievance\Interface\GrievanceRepositoryInterface;
use Modules\Grievance\Jobs\SubmitGrievanceJob;
use Modules\Grievance\Models\Grievance;
use Modules\Grievance\Models\GrievanceCategory;
use Modules\Grievance\Models\GrievanceMessage;
use Modules\Grievance\Models\GrievanceWorkflowStep;
use Modules\Grievance\Models\InboundSms;
use Modules\Grievance\Notifications\GrievanceAllocated;
use Modules\Master\Models\District;
// channel is a plain string code (see GrievanceIntakeData) resolved against
// the grievance_channels table via findChannelByCode() — no enum import.
use Modules\Master\Models\Division;
use Modules\Setting\Models\GrievanceIntakeSecuritySetting;

class GrievanceRegistrationService
{
    public function __construct(
        protected GrievanceRepositoryInterface $grievances,
        protected GrievanceDataTable $dataTable,
    ) {}

    public function table(Request $request): array
    {
        return $this->dataTable->toArray($request);
    }

    public function paginate(array $filters, int $perPage = 20): LengthAwarePaginator
    {
        return $this->grievances->paginate($filters, $perPage);
    }

    public function find(int $id): Grievance
    {
        return $this->grievances->findMany([$id])->firstOrFail();
    }

    // -------------------------------------------------------------------
    // THE single entry point. Public web app, mobile app, helpdesk officer,
    // SMS and USSD all build a GrievanceIntakeData and call this. Nothing
    // else in the codebase should create a Grievance row directly.
    // -------------------------------------------------------------------
    /**
     * Register a grievance from the public web form (legacy - uses full submit).
     *
     * @param  array  $data  Validated data from StorePublicGrievanceRequest
     * @param  UploadedFile[]  $attachments
     */
    public function registerPublic(array $data, array $attachments = []): Grievance
    {
        $intakeData = GrievanceIntakeData::fromPublicWebRequest($data, $attachments);

        // Create a tracking number immediately. A formal register reference is
        // assigned after the Responsible Manager completes screening.
        $grievance = $this->submitQuick($intakeData);
        SubmitGrievanceJob::dispatchSync($grievance->id);

        return $grievance;
    }

    /**
     * Quick submit - creates a trackable intake record immediately.
     * Heavy processing (routing and notifications) is deferred to a job.
     */
    public function submitQuick(GrievanceIntakeData $data): Grievance
    {
        return DB::transaction(function () use ($data) {
            $channel = $this->grievances->findChannelByCode($data->channel);

            $grievance = $this->grievances->create([
                'reference_no' => null,
                'tracking_no' => $this->nextTrackingNumberFor($data),
                'grievance_category_id' => $data->categoryId ?? null,
                'channel_id' => $channel?->id,
                'district_id' => $data->districtId,
                'description' => $data->description,
                'complainant_name' => $data->contactName,
                'complainant_phone' => $data->contactPhone,
                'complainant_email' => $data->contactEmail,
                'complainant_title' => $data->complainantTitle,
                'complainant_first_name' => $data->complainantFirstName,
                'complainant_surname' => $data->complainantSurname,
                'complainant_address' => $data->complainantAddress,
                'complainant_postcode' => $data->complainantPostcode,
                'complainant_mobile_phone' => $data->complainantMobilePhone,
                'preferred_contact_method' => $data->preferredContactMethod,
                'informal_resolution_attempted' => $data->informalResolutionAttempted,
                'informal_resolution_details' => $data->informalResolutionDetails,
                'previous_grievance_details' => $data->previousGrievanceDetails,
                'lodged_with_other_agency' => $data->lodgedWithOtherAgency,
                'other_agency_name' => $data->otherAgencyName,
                'incident_date' => $data->incidentDate,
                'people_involved' => $data->peopleInvolved,
                'requested_resolution' => $data->requestedResolution,
                'is_anonymous' => $data->isAnonymous,
                'raw_payload' => $data->rawPayload,
                'ussd_session_id' => $data->ussdSessionId,
                'status' => Grievance::STATUS_SUBMITTED,
                'registered_by' => $data->registeredBy,
                'complainant_acknowledged' => $data->complainantAcknowledged,
                'complainant_acknowledged_at' => $data->complainantAcknowledged ? now() : null,
                'complainant_signature_name' => $data->complainantSignatureName,
                'complainant_signature_date' => $data->complainantSignatureDate,
                'project_id' => $data->projectId,
                'is_previously_lodged' => $data->isPreviouslyLodged,
                'is_previously_finalized' => $data->isPreviouslyFinalized,
                'location_description' => $data->locationDescription,
                'latitude' => $data->latitude,
                'longitude' => $data->longitude,
                'location_accuracy_meters' => $data->locationAccuracyMeters,
                'preferred_language' => $data->preferredLanguage,
                'metadata' => $data->metadata,
                'public_duplicate_fingerprint' => $this->publicDuplicateFingerprint($data),
                'possible_duplicate_ids' => $data->possibleDuplicateIds ?: null,
                'ai_suggested_category_id' => null,
                'ai_confidence' => null,
            ]);

            if ($data->sourceGrievanceReference) {
                $sourceId = Grievance::where('reference_no', $data->sourceGrievanceReference)->value('id');

                if ($sourceId) {
                    $this->grievances->update($grievance, ['source_grievance_id' => $sourceId]);
                }
            }

            $this->attachMedia($grievance, $data->attachments);

            $this->grievances->recordStatus(
                $grievance, from: null, to: Grievance::STATUS_SUBMITTED,
                actorId: $data->registeredBy,
                actorRole: $data->resolveActorRole(),
            );

            return $grievance->refresh();
        });
    }

    public function findRecentPublicDuplicate(GrievanceIntakeData $data): ?Grievance
    {
        $fingerprint = $this->publicDuplicateFingerprint($data);
        $windowHours = GrievanceIntakeSecuritySetting::current()->duplicate_window_hours;

        if (! $fingerprint || $windowHours === 0) {
            return null;
        }

        return Grievance::query()
            ->where('public_duplicate_fingerprint', $fingerprint)
            ->where('created_at', '>=', now()->subHours($windowHours))
            ->first();
    }

    private function publicDuplicateFingerprint(GrievanceIntakeData $data): ?string
    {
        if (! in_array($data->channel, ['web', 'mobile_app'], true) || ! $data->intakeIp) {
            return null;
        }

        return app(GrievanceIntakeSecurityService::class)->duplicateFingerprint(
            $data->description,
            $data->categoryId,
            $data->contactPhone,
            $data->contactEmail,
            $data->isAnonymous,
            $data->intakeIp,
        );
    }

    /**
     * Full processing - category resolution, routing, and notifications.
     * Runs in a queued job after quick submit.
     */
    public function processAsync(int $grievanceId): void
    {
        $grievance = Grievance::with(['category', 'channel', 'district'])->findOrFail($grievanceId);

        $category = $this->resolveCategoryForAsync($grievance);

        $grievance->update([
            'grievance_category_id' => $category->id,
            'ai_suggested_category_id' => null,
            'ai_confidence' => null,
        ]);

        // Build minimal intake data from grievance for routing/acknowledgement
        $intakeData = new GrievanceIntakeData(
            channel: $grievance->channel?->code ?? 'web',
            description: $grievance->description,
            categoryId: $category->id,
            districtId: $grievance->district_id,
            divisionId: $grievance->division_id,
            sectionId: $grievance->section_id,
            contactPhone: $grievance->complainant_phone,
            contactEmail: $grievance->complainant_email,
            contactName: $grievance->complainant_name,
            isAnonymous: $grievance->is_anonymous,
            locationDescription: $grievance->location_description,
            latitude: $grievance->latitude,
            longitude: $grievance->longitude,
            locationAccuracyMeters: $grievance->location_accuracy_meters,
            projectId: $grievance->project_id,
            isPreviouslyLodged: $grievance->is_previously_lodged,
            isPreviouslyFinalized: $grievance->is_previously_finalized,
            metadata: $grievance->metadata,
            preferredLanguage: $grievance->preferred_language,
        );

        $this->routeGrievance($grievance, $category, $intakeData);
        if ($grievance->is_previously_lodged || $grievance->is_previously_finalized) {
            Notification::send($this->usersForRole('Director')->get(), new GrievanceAllocated($grievance));
        }

        event(new GrievanceRegistered($grievance));
    }

    /**
     * Resolve category for async processing without automated classification.
     */
    protected function resolveCategoryForAsync(Grievance $grievance): GrievanceCategory
    {
        if ($grievance->grievance_category_id) {
            return GrievanceCategory::findOrFail($grievance->grievance_category_id);
        }

        return GrievanceCategory::where('slug', 'other')->first()
            ?? GrievanceCategory::query()->firstOrFail();
    }

    public function submit(GrievanceIntakeData $data): Grievance
    {
        return DB::transaction(function () use ($data) {
            $category = $this->resolveCategory($data);

            $channel = $this->grievances->findChannelByCode($data->channel);

            $grievance = $this->grievances->create([
                'reference_no' => null,
                'tracking_no' => $this->nextTrackingNumberFor($data),
                'grievance_category_id' => $category->id,
                'channel_id' => $channel?->id,
                'district_id' => $data->districtId,
                'description' => $data->description,
                'complainant_name' => $data->contactName,
                'complainant_phone' => $data->contactPhone,
                'complainant_email' => $data->contactEmail,
                'complainant_title' => $data->complainantTitle,
                'complainant_first_name' => $data->complainantFirstName,
                'complainant_surname' => $data->complainantSurname,
                'complainant_address' => $data->complainantAddress,
                'complainant_postcode' => $data->complainantPostcode,
                'complainant_mobile_phone' => $data->complainantMobilePhone,
                'preferred_contact_method' => $data->preferredContactMethod,
                'informal_resolution_attempted' => $data->informalResolutionAttempted,
                'informal_resolution_details' => $data->informalResolutionDetails,
                'previous_grievance_details' => $data->previousGrievanceDetails,
                'lodged_with_other_agency' => $data->lodgedWithOtherAgency,
                'other_agency_name' => $data->otherAgencyName,
                'incident_date' => $data->incidentDate,
                'people_involved' => $data->peopleInvolved,
                'requested_resolution' => $data->requestedResolution,
                'is_anonymous' => $data->isAnonymous,
                'raw_payload' => $data->rawPayload,
                'ussd_session_id' => $data->ussdSessionId,
                'status' => Grievance::STATUS_SUBMITTED,
                'registered_by' => $data->registeredBy,
                'complainant_acknowledged' => $data->complainantAcknowledged,
                'complainant_acknowledged_at' => $data->complainantAcknowledged ? now() : null,
                'complainant_signature_name' => $data->complainantSignatureName,
                'complainant_signature_date' => $data->complainantSignatureDate,
                'project_id' => $data->projectId,
                'is_previously_lodged' => $data->isPreviouslyLodged,
                'is_previously_finalized' => $data->isPreviouslyFinalized,
                'location_description' => $data->locationDescription,
                'latitude' => $data->latitude,
                'longitude' => $data->longitude,
                'location_accuracy_meters' => $data->locationAccuracyMeters,
                'preferred_language' => $data->preferredLanguage,
                'metadata' => $data->metadata,
                'possible_duplicate_ids' => $data->possibleDuplicateIds ?: null,
                'ai_suggested_category_id' => null,
                'ai_confidence' => null,
            ]);

            if ($data->sourceGrievanceReference) {
                $sourceId = Grievance::where('reference_no', $data->sourceGrievanceReference)->value('id');

                if ($sourceId) {
                    $this->grievances->update($grievance, ['source_grievance_id' => $sourceId]);
                }
            }

            $this->attachMedia($grievance, $data->attachments);

            $this->grievances->recordStatus(
                $grievance, from: null, to: Grievance::STATUS_SUBMITTED,
                actorId: $data->registeredBy,
                actorRole: $data->resolveActorRole(),
            );

            $this->routeGrievance($grievance, $category, $data);
            if ($data->isPreviouslyLodged || $data->isPreviouslyFinalized) {
                Notification::send($this->usersForRole('Director')->get(), new GrievanceAllocated($grievance));
            }

            event(new GrievanceRegistered($grievance));

            return $grievance->refresh();
        });
    }

    /**
     * Use the caller-selected category, or route uncategorized submissions to
     * "Other" so a human can review the case category.
     */
    protected function resolveCategory(GrievanceIntakeData $data): GrievanceCategory
    {
        if ($data->categoryId) {
            return GrievanceCategory::findOrFail($data->categoryId);
        }

        return GrievanceCategory::where('slug', 'other')->first()
            ?? GrievanceCategory::query()->firstOrFail();
    }

    protected function nextTrackingNumberFor(GrievanceIntakeData $data): string
    {
        if ($data->channel !== 'ussd' || ! $data->districtId) {
            return $this->grievances->nextTrackingNumber();
        }

        $districtCode = District::whereKey($data->districtId)->value('code');
        $districtSuffix = [
            'MS' => 'MSR',
            'BE' => 'BER',
            'LE' => 'LER',
            'BB' => 'BTB',
            'MF' => 'MAF',
            'MH' => 'MHK',
            'QT' => 'QUT',
            'QN' => 'QCN',
            'MK' => 'MOK',
            'TT' => 'TBT',
        ][$districtCode] ?? strtoupper((string) $districtCode);

        do {
            $trackingNumber = sprintf('LSGR-%s-%05d', $districtSuffix, random_int(0, 99999));
        } while (Grievance::where('tracking_no', $trackingNumber)->exists());

        return $trackingNumber;
    }

    protected function routeGrievance(Grievance $grievance, GrievanceCategory $category, GrievanceIntakeData $data): void
    {
        $policy = DB::table('grievance_sla_policies')->where('is_active', true)->orderBy('id')->first();
        $now = now();

        $divisionId = $data->divisionId ?? $this->resolveRoutingDivisionId($category, $data->districtId);
        $sectionId = $data->sectionId ?? $category->default_section_id ?? null;
        $firstStep = GrievanceWorkflowStep::query()
            ->where('workflow_key', 'default')
            ->where('is_active', true)
            ->orderBy('step_number')
            ->first();

        if (! $firstStep) {
            throw new \RuntimeException('Cannot register a grievance because no active workflow step is configured.');
        }

        $grievance->setAttribute('division_id', $divisionId);
        $grievance->setAttribute('section_id', $sectionId);
        $assignedOfficerId = null;
        if ($firstStep->action_type === 'review' && $firstStep->role_name === 'Helpdesk Officer') {
            $helpdeskOfficer = app(HelpdeskOfficerAssignmentService::class)->assignFor(
                $grievance,
                $firstStep->approver_user_id,
            );

            if (! $helpdeskOfficer) {
                throw new \RuntimeException('Cannot register a grievance because no active Helpdesk Officer is available.');
            }

            $assignedOfficerId = $helpdeskOfficer->id;
        }

        $this->grievances->update($grievance, [
            'division_id' => $divisionId,
            'section_id' => $sectionId,
            'assigned_officer_id' => $assignedOfficerId,
            'status' => Grievance::STATUS_SUBMITTED,
            'current_workflow_step_id' => $firstStep->id,
            'grievance_sla_policy_id' => $policy?->id,
            'first_response_due_at' => $now->copy()->addHours($policy?->acknowledgement_hours ?? 48),
            'resolution_due_at' => $now->copy()->addHours($policy?->resolution_hours ?? 168),
            'sla_due_at' => $now->copy()->addHours($policy?->acknowledgement_hours ?? 48),
        ]);

        if ($assignedOfficerId !== null) {
            DB::table('grievance_assignments')->insert([
                'grievance_id' => $grievance->id,
                'action' => 'assigned',
                'to_division_id' => $divisionId,
                'to_section_id' => $sectionId,
                'to_officer_id' => $assignedOfficerId,
                'acted_by' => $grievance->registered_by,
                'reason' => 'Automatically assigned to an active Helpdesk Officer based on geographic scope and workload.',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        $approvers = $assignedOfficerId
            ? User::query()->whereKey($assignedOfficerId)->get()
            : ($firstStep->approver_user_id
            ? User::query()->whereKey($firstStep->approver_user_id)->get()
            : $this->usersForRole($firstStep->role_name)->get());

        Notification::send($approvers, new GrievanceAllocated($grievance));
    }

    private function resolveRoutingDivisionId(GrievanceCategory $category, ?int $districtId): ?int
    {
        if ($category->division_id) {
            return $category->division_id;
        }

        $districtCode = District::whereKey($districtId)->value('code');
        $divisionCode = match ($districtCode) {
            'BE', 'BB', 'LE' => 'NR',
            'MS' => 'CR',
            'MF', 'MH', 'MK', 'QN', 'QT', 'TT' => 'SR',
            default => null,
        };

        return $divisionCode ? Division::where('code', $divisionCode)->value('id') : null;
    }

    // -------------------------------------------------------------------
    // Edit / list / export — unchanged
    // -------------------------------------------------------------------

    public function update(Grievance $grievance, array $data, array $newAttachments = [], array $removeMediaIds = []): Grievance
    {
        $previousStatus = $grievance->status;
        $previousSectionId = $grievance->section_id;
        $actor = Auth::user();
        $grievance = $this->grievances->update($grievance, $data);

        $remarks = $data['closed_reason'] ?? null;

        if ($actor?->hasRole('Division Director')
            && array_key_exists('section_id', $data)
            && $data['section_id']
            && (int) $data['section_id'] !== (int) $previousSectionId
            && $previousStatus === 'allocated_division') {
            $grievance = $this->grievances->update($grievance, ['status' => 'allocated_section']);
            $this->grievances->recordStatus(
                $grievance,
                $previousStatus,
                'allocated_section',
                $actor->id,
                $actor->getRoleNames()->first(),
                $remarks ?: 'Allocated to section from Division Director edit.',
            );

            DB::table('grievance_assignments')->insert([
                'grievance_id' => $grievance->id,
                'action' => 'allocated',
                'to_division_id' => $grievance->division_id,
                'to_section_id' => $data['section_id'],
                'acted_by' => $actor->id,
                'reason' => $remarks ?: 'Allocated to section.',
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            Notification::send(
                $this->usersForRole('Section Manager')->where('section_id', $data['section_id'])->get(),
                new GrievanceAllocated($grievance),
            );
        }

        $this->grievances->recordStatus(
            $grievance,
            $grievance->status,
            $grievance->status,
            $actor?->id,
            $actor?->getRoleNames()->first(),
            $remarks ?: 'Case details or evidence updated.',
        );

        $this->attachMedia($grievance, $newAttachments);
        $this->removeMedia($grievance, $removeMediaIds);

        return $grievance;
    }

    public function bulkDelete(array $ids): int
    {
        return $this->grievances->bulkDelete($ids);
    }

    public function exportQuery(array $filters): Builder
    {
        return $this->grievances->queryForExport($filters);
    }

    /** @param UploadedFile[] $files */
    protected function attachMedia(Grievance $grievance, array $files): void
    {
        foreach ($files as $file) {
            if ($file instanceof UploadedFile) {
                $grievance->addMedia($file)->toMediaCollection(Grievance::MEDIA_COLLECTION);
            }
        }
    }

    protected function removeMedia(Grievance $grievance, array $mediaIds): void
    {
        if (empty($mediaIds)) {
            return;
        }

        $grievance->media()->whereIn('id', $mediaIds)->get()->each->delete();
    }

    /**
     * Resolve role recipients without Spatie's throwing role-name scope.
     * Workflow role names are configurable, so a missing role must not roll
     * back an otherwise valid grievance registration.
     */
    private function usersForRole(?string $roleName): Builder
    {
        return User::query()->whereHas('roles', function (Builder $roles) use ($roleName): void {
            $roles->where('guard_name', 'web');

            if ($roleName === null || trim($roleName) === '') {
                $roles->whereRaw('1 = 0');

                return;
            }

            $roles->where('name', $roleName);
        });
    }

    // -------------------------------------------------------------------
    // USSD — now just builds a DTO and calls submit()
    // -------------------------------------------------------------------

    public function handleUssd(string $sessionId, string $phoneNumber, string $text): string
    {
        $steps = $text === '' ? [] : array_map('trim', explode('*', $text));

        if ($steps === []) {
            return "CON Lodge a new grievance\n1. Lodge a new grievance\n0. Exit";
        }

        if ($steps[0] === '0') {
            return 'END Thank you for using the GRMS grievance service.';
        }

        if ($steps[0] !== '1') {
            return "END Invalid selection. Please dial again.";
        }

        $districts = $this->ussdDistricts();
        if (count($steps) === 1) {
            return "CON Select your district:\n".$this->numberedMenu($districts->pluck('name'));
        }

        if ($steps[1] === '0') {
            return 'END Your grievance was cancelled and was not submitted.';
        }

        $districtIndex = filter_var($steps[1], FILTER_VALIDATE_INT);
        if ($districtIndex === false || $districtIndex < 1 || $districtIndex > $districts->count()) {
            return 'END Invalid district selection. Please dial again.';
        }
        $district = $districts->get($districtIndex - 1);

        $categories = GrievanceCategory::active()->get();
        if ($categories->isEmpty()) {
            return 'END Grievance categories are temporarily unavailable.';
        }

        $pageSize = 4;
        $page = 1;
        $categoryStep = 2;

        while (($steps[$categoryStep] ?? null) === '9') {
            if ($page * $pageSize >= $categories->count()) {
                return 'END Invalid category page. Please dial again.';
            }
            $page++;
            $categoryStep++;
        }

        if (($steps[$categoryStep] ?? null) === '0') {
            return 'END Your grievance was cancelled and was not submitted.';
        }

        if (! array_key_exists($categoryStep, $steps)) {
            return $this->ussdCategoryMenu($categories, $page, $pageSize);
        }

        $categoryChoice = filter_var($steps[$categoryStep], FILTER_VALIDATE_INT);
        $category = $categoryChoice === false
            ? null
            : $categories->get((($page - 1) * $pageSize) + $categoryChoice - 1);

        if (! $categoryChoice || $categoryChoice < 1 || $categoryChoice > $pageSize || ! $category) {
            return 'END Invalid category selection. Please dial again.';
        }

        $descriptionStep = $categoryStep + 1;
        if (! array_key_exists($descriptionStep, $steps)) {
            return "CON Briefly describe the issue (max 200 characters):";
        }

        $description = trim(str_replace(["\r", "\n"], ' ', $steps[$descriptionStep]));
        $maxDescriptionLength = (int) config('grievance.ussd.max_description_length', 200);

        if ($description === '' || mb_strlen($description) > $maxDescriptionLength) {
            return "END Description must be between 1 and {$maxDescriptionLength} characters. Please dial again.";
        }

        // Keep review screens short enough for common USSD gateway limits.
        // Longer descriptions are shown in sequential chunks before the final confirmation.
        $reviewChunkLength = 70;
        $reviewPages = max(1, (int) ceil(mb_strlen($description) / $reviewChunkLength));
        $reviewActions = array_slice($steps, $descriptionStep + 1);

        if (in_array('2', $reviewActions, true)) {
            return 'END Your grievance was cancelled and was not submitted.';
        }

        if (count($reviewActions) < $reviewPages - 1) {
            if (collect($reviewActions)->contains(fn (string $action) => $action !== '1')) {
                return 'END Invalid selection. Please dial again.';
            }

            $page = count($reviewActions) + 1;
            $details = mb_substr($description, count($reviewActions) * $reviewChunkLength, $reviewChunkLength);

            return "CON Review details ({$page}/{$reviewPages})\nDetails: {$details}\n1. Continue\n2. Cancel";
        }

        if (count($reviewActions) === $reviewPages - 1) {
            $details = mb_substr($description, ($reviewPages - 1) * $reviewChunkLength, $reviewChunkLength);

            return "CON Confirm your grievance\nDistrict: {$district->name}\nCategory: {$category->name_en}\nDetails: {$details}\n1. Confirm & submit\n2. Cancel";
        }

        if (count($reviewActions) !== $reviewPages
            || collect(array_slice($reviewActions, 0, -1))->contains(fn (string $action) => $action !== '1')) {
            return 'END Invalid session. Please dial again.';
        }

        $confirmation = end($reviewActions);
        if ($confirmation !== '1') {
            return 'END Invalid confirmation. Please dial again.';
        }

        return $this->submitFromUssd(
            $category,
            $district,
            $description,
            $phoneNumber,
            $sessionId,
            $text,
        );
    }

    protected function ussdDistricts()
    {
        $codesInMenuOrder = ['MS', 'BE', 'LE', 'BB', 'MF', 'MH', 'QT', 'QN', 'MK', 'TT'];
        $districtsByCode = District::whereIn('code', $codesInMenuOrder)->get()->keyBy('code');

        return collect($codesInMenuOrder)
            ->map(fn (string $code) => $districtsByCode->get($code))
            ->filter()
            ->values();
    }

    protected function ussdCategoryMenu($categories, int $page, int $pageSize): string
    {
        $totalPages = (int) ceil($categories->count() / $pageSize);
        $pageCategories = $categories->slice(($page - 1) * $pageSize, $pageSize);
        $menu = $pageCategories->values()->map(
            fn (GrievanceCategory $category, int $index) => ($index + 1).'. '.mb_strimwidth($category->name_en, 0, 31, '…'),
        )->implode("\n");

        if ($page < $totalPages) {
            $menu .= "\n9. More categories";
        }

        $menu .= "\n0. Cancel";

        return "CON Select grievance category ({$page}/{$totalPages}):\n{$menu}";
    }

    protected function submitFromUssd(
        GrievanceCategory $category,
        District $district,
        string $description,
        string $phone,
        string $sessionId,
        string $rawText,
    ): string {
        $existing = Grievance::where('ussd_session_id', $sessionId)->first();
        if ($existing) {
            return "END Your grievance reference number is {$existing->tracking_no}. Save it to track your grievance.";
        }

        $grievance = $this->submit(GrievanceIntakeData::fromUssd(
            categoryId: $category->id,
            districtId: $district->id,
            description: $description,
            phone: $phone,
            rawPayload: ['session_id' => $sessionId, 'text' => $rawText],
            sessionId: $sessionId,
        ));

        return "END Thank you. Your grievance has been recorded. Reference no: {$grievance->tracking_no}. Save it to track your grievance.";
    }

    // -------------------------------------------------------------------
    // SMS — structured messages use their selected category; uncategorized
    // free-text messages are registered under "Other" for human review.
    // -------------------------------------------------------------------

    public function handleSms(string $from, string $text): array
    {
        $text = trim($text);

        if (preg_match('/^GRV\s+([A-Z0-9]+)\s+([A-Z0-9]+)\s+(.+)$/i', $text, $m)) {
            $category = $this->grievances->findCategoryByCode($m[1]);
            $district = $this->grievances->findDistrictByCode($m[2]);

            if ($category && $district) {
                $grievance = $this->submit(GrievanceIntakeData::fromSms(
                    description: $m[3],
                    phone: $from,
                    rawPayload: ['raw_text' => $text],
                    categoryId: $category->id,
                    districtId: $district->id,
                ));

                return ['registered' => true, 'grievance' => $grievance];
            }
        }

        // Too short to be meaningful — keep the unread inbox fallback rather
        // than creating a grievance that has no useful description.
        if (mb_strlen($text) < 10) {
            $inbound = InboundSms::create(['from_number' => $from, 'raw_message' => $text, 'status' => 'pending']);

            return ['registered' => false, 'inbound_sms' => $inbound];
        }

        $grievance = $this->submit(GrievanceIntakeData::fromSms(
            description: $text,
            phone: $from,
            rawPayload: ['raw_text' => $text],
        ));

        return ['registered' => true, 'grievance' => $grievance];
    }

    protected function numberedMenu($items): string
    {
        return $items->values()->map(fn ($v, $i) => ($i + 1).". {$v}")->implode("\n");
    }

    // -------------------------------------------------------------------
    // Tracking / messaging / rating — unchanged
    // -------------------------------------------------------------------

    public function track(string $referenceNo, ?string $contact): ?Grievance
    {
        return $this->grievances->findForTracking($referenceNo, $contact);
    }

    public function addCitizenMessage(Grievance $grievance, string $contact, string $body): ?GrievanceMessage
    {
        if ($grievance->is_anonymous || $grievance->status === 'closed' || $grievance->status === 'rejected') {
            return null;
        }

        if (! $this->grievances->findForTracking($grievance->tracking_no, $contact)
            && ! ($grievance->reference_no && $this->grievances->findForTracking($grievance->reference_no, $contact))) {
            return null;
        }

        return $this->grievances->addMessage($grievance, 'citizen', null, $body);
    }

    public function rate(Grievance $grievance, string $contact, int $rating): ?Grievance
    {
        if (! in_array($grievance->status, ['resolved', 'closed'])) {
            return null;
        }

        if (! $grievance->is_anonymous
            && ! $this->grievances->findForTracking($grievance->tracking_no, $contact)
            && ! ($grievance->reference_no && $this->grievances->findForTracking($grievance->reference_no, $contact))) {
            return null;
        }

        return $this->grievances->rate($grievance, $rating);
    }

    public function recordComplainantSatisfaction(Grievance $grievance, ?string $contact, bool $satisfied): ?Grievance
    {
        if (! in_array($grievance->status, ['resolved', 'closed'])
            || $grievance->complainant_satisfaction !== null) {
            return null;
        }

        if (! $grievance->is_anonymous
            && (! $contact
                || (! $this->grievances->findForTracking($grievance->tracking_no, $contact)
                    && ! ($grievance->reference_no && $this->grievances->findForTracking($grievance->reference_no, $contact))))) {
            return null;
        }

        if (! $this->grievances->recordComplainantSatisfaction(
            $grievance,
            $satisfied ? 'satisfied' : 'not_satisfied',
        )) {
            return null;
        }

        return $grievance->refresh();
    }
}
