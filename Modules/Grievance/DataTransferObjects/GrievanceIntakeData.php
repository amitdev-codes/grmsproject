<?php

namespace Modules\Grievance\DataTransferObjects;

use Illuminate\Http\UploadedFile;
use Modules\Master\Models\District;

/**
 * Carries everything needed to register a grievance, regardless of where it
 * came from. Every controller/handler builds one of these and hands it to
 * GrievanceRegistrationService::submit() — nothing else creates a
 * Grievance row.
 *
 * `channel` is a plain string matching the `code` column on
 * grievance_channels (web, mobile_app, sms, ussd, whatsapp, helpdesk, clo,
 * rd_office, box, grc, community_forum, chief, social_media, ...). It is
 * intentionally NOT a PHP enum — that table is seeded/config-driven data,
 * not a fixed set baked into code.
 */
final class GrievanceIntakeData
{
    /** @param UploadedFile[] $attachments */
    /**
     * @param  list<int>  $possibleDuplicateIds
     */
    public function __construct(
        public readonly string $channel,
        public readonly string $description,
        public readonly ?int $categoryId = null,
        public readonly ?int $districtId = null,
        public readonly ?int $divisionId = null,        // null => auto-routed from category/district
        public readonly ?int $sectionId = null,
        public readonly ?string $contactPhone = null,
        public readonly ?string $contactEmail = null,
        public readonly ?string $contactName = null,
        public readonly bool $isAnonymous = false,
        public readonly ?int $registeredBy = null,       // staff user id, when a person keyed it in
        public readonly ?string $actorRole = null,       // override; usually left null (see resolveActorRole())
        public readonly ?string $ussdSessionId = null,
        public readonly ?string $locationDescription = null,
        public readonly ?float $latitude = null,
        public readonly ?float $longitude = null,
        public readonly ?float $locationAccuracyMeters = null,
        public readonly ?int $projectId = null,
        public readonly ?string $sourceGrievanceReference = null,
        public readonly bool $isPreviouslyLodged = false,
        public readonly bool $isPreviouslyFinalized = false,
        public readonly ?array $metadata = null,
        public readonly ?array $rawPayload = null,
        public readonly array $attachments = [],
        public readonly string $preferredLanguage = 'en',
        public readonly ?string $intakeIp = null,
        public readonly ?string $complainantTitle = null,
        public readonly ?string $complainantFirstName = null,
        public readonly ?string $complainantSurname = null,
        public readonly ?string $complainantAddress = null,
        public readonly ?string $complainantPostcode = null,
        public readonly ?string $complainantMobilePhone = null,
        public readonly ?string $preferredContactMethod = null,
        public readonly ?bool $informalResolutionAttempted = null,
        public readonly ?string $informalResolutionDetails = null,
        public readonly ?string $previousGrievanceDetails = null,
        public readonly ?bool $lodgedWithOtherAgency = null,
        public readonly ?string $otherAgencyName = null,
        public readonly ?string $incidentDate = null,
        public readonly ?string $peopleInvolved = null,
        public readonly ?string $requestedResolution = null,
        public readonly bool $complainantAcknowledged = false,
        public readonly ?string $complainantSignatureName = null,
        public readonly ?string $complainantSignatureDate = null,
        public readonly array $possibleDuplicateIds = [],
    ) {}

    /** Who to record as the actor in status history / audit log. */
    public function resolveActorRole(): string
    {
        return $this->actorRole ?? ($this->registeredBy ? 'helpdesk_officer' : 'self_service');
    }

    /** Public web app — grievances/add (StorePublicGrievanceRequest::safe()). */
    /**
     * @param  array<string, mixed>  $v
     * @param  UploadedFile[]  $attachments
     * @param  list<int>  $possibleDuplicateIds
     */
    public static function fromPublicWebRequest(
        array $v,
        array $attachments,
        ?string $intakeIp = null,
        array $possibleDuplicateIds = [],
    ): self {
        $districtId = $v['district_id'] ?? null;
        $isAnonymous = (bool) ($v['is_anonymous'] ?? false);
        $mobilePhone = $isAnonymous ? null : ($v['complainant_mobile_phone'] ?? null);
        $preferredContactMethod = $isAnonymous ? null : ($v['preferred_contact_method'] ?? null);
        $contactPhone = $isAnonymous
            ? null
            : ($preferredContactMethod === 'mobile'
                ? ($mobilePhone ?? ($v['contact_phone'] ?? null))
                : (($v['contact_phone'] ?? null) ?? $mobilePhone));

        return new self(
            channel: 'web',
            description: $v['description'],
            categoryId: $v['category_id'] ?? null,
            districtId: $districtId,
            divisionId: $districtId ? District::whereKey($districtId)->value('division_id') : null,
            contactPhone: $contactPhone,
            contactEmail: $isAnonymous ? null : ($v['contact_email'] ?? null),
            contactName: $isAnonymous ? null : ($v['contact_name'] ?? null),
            isAnonymous: $isAnonymous,
            locationDescription: $v['location_description'] ?? null,
            latitude: $v['latitude'] ?? null,
            longitude: $v['longitude'] ?? null,
            locationAccuracyMeters: $v['location_accuracy_meters'] ?? null,
            projectId: $v['project_id'] ?? null,
            sourceGrievanceReference: $v['source_grievance_reference'] ?? null,
            isPreviouslyLodged: (bool) ($v['is_previously_lodged'] ?? false),
            isPreviouslyFinalized: (bool) ($v['is_previously_finalized'] ?? false),
            metadata: $v['metadata'] ?? null,
            attachments: $attachments,
            preferredLanguage: $v['preferred_language'] ?? 'en',
            intakeIp: $intakeIp,
            complainantTitle: $isAnonymous ? null : ($v['complainant_title'] ?? null),
            complainantFirstName: $isAnonymous ? null : ($v['complainant_first_name'] ?? null),
            complainantSurname: $isAnonymous ? null : ($v['complainant_surname'] ?? null),
            complainantAddress: $isAnonymous ? null : ($v['complainant_address'] ?? null),
            complainantPostcode: $isAnonymous ? null : ($v['complainant_postcode'] ?? null),
            complainantMobilePhone: $mobilePhone,
            preferredContactMethod: $preferredContactMethod,
            informalResolutionAttempted: isset($v['informal_resolution_attempted'])
                ? (bool) $v['informal_resolution_attempted']
                : null,
            informalResolutionDetails: $v['informal_resolution_details'] ?? null,
            previousGrievanceDetails: $v['previous_grievance_details'] ?? null,
            lodgedWithOtherAgency: isset($v['lodged_with_other_agency'])
                ? (bool) $v['lodged_with_other_agency']
                : null,
            otherAgencyName: $v['other_agency_name'] ?? null,
            incidentDate: $v['incident_date'] ?? null,
            peopleInvolved: $v['people_involved'] ?? null,
            requestedResolution: $v['requested_resolution'] ?? null,
            complainantAcknowledged: (bool) ($v['complainant_acknowledged'] ?? false),
            complainantSignatureName: $v['complainant_signature_name'] ?? null,
            complainantSignatureDate: $v['complainant_signature_date'] ?? null,
            possibleDuplicateIds: $possibleDuplicateIds,
        );
    }

    /** Mobile app submission. */
    public static function fromMobileApi(array $v, array $attachments = [], ?string $intakeIp = null): self
    {
        $isAnonymous = (bool) ($v['is_anonymous'] ?? false);

        return new self(
            channel: 'mobile_app',
            description: $v['description'],
            categoryId: $v['category_id'] ?? null,
            districtId: $v['district_id'] ?? null,
            divisionId: $v['division_id'] ?? null,
            contactPhone: $isAnonymous ? null : ($v['contact_phone'] ?? null),
            contactEmail: $isAnonymous ? null : ($v['contact_email'] ?? null),
            contactName: $isAnonymous ? null : ($v['contact_name'] ?? null),
            isAnonymous: $isAnonymous,
            locationDescription: $v['location_description'] ?? null,
            latitude: isset($v['latitude']) ? (float) $v['latitude'] : null,
            longitude: isset($v['longitude']) ? (float) $v['longitude'] : null,
            locationAccuracyMeters: isset($v['location_accuracy_meters']) ? (float) $v['location_accuracy_meters'] : null,
            projectId: $v['project_id'] ?? null,
            sourceGrievanceReference: $v['source_grievance_reference'] ?? null,
            isPreviouslyLodged: (bool) ($v['is_previously_lodged'] ?? false),
            isPreviouslyFinalized: (bool) ($v['is_previously_finalized'] ?? false),
            metadata: $v['metadata'] ?? null,
            attachments: $attachments,
            preferredLanguage: $v['preferred_language'] ?? 'en',
            intakeIp: $intakeIp,
        );
    }

    /**
     * SMS — category/district are only known when the citizen used the
     * "GRV <catcode> <distcode> <text>" format; otherwise pass them as null
     * and the "Other" category is used for human review.
     */
    public static function fromSms(string $description, string $phone, array $rawPayload, ?int $categoryId = null, ?int $districtId = null): self
    {
        return new self(
            channel: 'sms',
            description: $description,
            categoryId: $categoryId,
            districtId: $districtId,
            contactPhone: $phone,
            rawPayload: $rawPayload,
        );
    }

    /** WhatsApp bot — same shape as SMS. */
    public static function fromWhatsapp(string $description, string $phone, array $rawPayload, ?int $categoryId = null, ?int $districtId = null): self
    {
        return new self(
            channel: 'whatsapp',
            description: $description,
            categoryId: $categoryId,
            districtId: $districtId,
            contactPhone: $phone,
            rawPayload: $rawPayload,
        );
    }

    public static function fromUssd(int $categoryId, int $districtId, string $description, string $phone, array $rawPayload, ?string $sessionId = null): self
    {
        return new self(
            channel: 'ussd',
            description: $description,
            categoryId: $categoryId,
            districtId: $districtId,
            contactPhone: $phone,
            rawPayload: $rawPayload,
            ussdSessionId: $sessionId,
        );
    }

    /**
     * One factory for every staff-mediated / physically-collected channel:
     * helpdesk officer, Community Liaison Officer, RD office walk-in,
     * grievance box, Grievance Redress Committee, multi-stakeholder forum,
     * chief/councillor, or social media a staffer noticed and logged.
     * Pass the grievance_channels.code that applies — no new method needed
     * per channel.
     */
    public static function fromStaffChannel(string $channelCode, array $v, int $registeredBy, array $attachments = []): self
    {
        return new self(
            channel: $channelCode,
            description: $v['description'],
            categoryId: $v['category_id'] ?? null,
            districtId: $v['district_id'] ?? null,
            divisionId: $v['division_id'] ?? null,
            sectionId: $v['section_id'] ?? null,
            contactPhone: $v['contact_phone'] ?? null,
            contactEmail: $v['contact_email'] ?? null,
            contactName: $v['contact_name'] ?? null,
            isAnonymous: (bool) ($v['is_anonymous'] ?? false),
            isPreviouslyLodged: (bool) ($v['is_previously_lodged'] ?? false),
            registeredBy: $registeredBy,
            locationDescription: $v['location_description'] ?? null,
            metadata: $v['metadata'] ?? null,
            attachments: $attachments,
            complainantTitle: $v['complainant_title'] ?? null,
            complainantFirstName: $v['complainant_first_name'] ?? null,
            complainantSurname: $v['complainant_surname'] ?? null,
            complainantAddress: $v['complainant_address'] ?? null,
            complainantPostcode: $v['complainant_postcode'] ?? null,
            complainantMobilePhone: $v['complainant_mobile_phone'] ?? null,
            preferredContactMethod: $v['preferred_contact_method'] ?? null,
            informalResolutionAttempted: isset($v['informal_resolution_attempted']) ? (bool) $v['informal_resolution_attempted'] : null,
            informalResolutionDetails: $v['informal_resolution_details'] ?? null,
            previousGrievanceDetails: $v['previous_grievance_details'] ?? null,
            lodgedWithOtherAgency: isset($v['lodged_with_other_agency']) ? (bool) $v['lodged_with_other_agency'] : null,
            otherAgencyName: $v['other_agency_name'] ?? null,
            incidentDate: $v['incident_date'] ?? null,
            peopleInvolved: $v['people_involved'] ?? null,
            requestedResolution: $v['requested_resolution'] ?? null,
            complainantAcknowledged: (bool) ($v['complainant_acknowledged'] ?? false),
            complainantSignatureName: $v['complainant_signature_name'] ?? null,
            complainantSignatureDate: $v['complainant_signature_date'] ?? null,
            possibleDuplicateIds: $v['possible_duplicate_ids'] ?? [],
        );
    }
}
