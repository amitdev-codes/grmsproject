<?php

namespace Modules\Grievance\Repositories;

use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Modules\Grievance\Interface\GrievanceRepositoryInterface;
use Modules\Grievance\Models\Grievance;
use Modules\Grievance\Models\GrievanceCategory;
use Modules\Grievance\Models\GrievanceChannel;
use Modules\Grievance\Models\GrievanceMessage;
use Modules\Grievance\Models\GrievanceStatusHistory;
use Modules\Grievance\Models\ReferenceSequence;
use Modules\Grievance\Services\GrievanceCommunicationService;
use Modules\Grievance\Services\PendingGrievanceQueueService;
use Modules\Master\Models\District;

class GrievanceRepository implements GrievanceRepositoryInterface
{
    public function create(array $data): Grievance
    {
        return Grievance::create($data);
    }

    public function update(Grievance $grievance, array $data): Grievance
    {
        $grievance->update($data);

        return $grievance->refresh();
    }

    public function findByReference(string $referenceNo): ?Grievance
    {
        return Grievance::where('reference_no', $referenceNo)
            ->orWhere('tracking_no', $referenceNo)
            ->first();
    }

    public function findCategoryByCode(string $code): ?GrievanceCategory
    {
        return GrievanceCategory::where('code', strtoupper($code))->active()->first();
    }

    public function findDistrictByCode(string $code): ?District
    {
        return District::where('code', strtoupper($code))->first();
    }

    public function findChannelByCode(string $code): ?GrievanceChannel
    {
        return GrievanceChannel::where('code', $code)->where('is_active', true)->first();
    }

    public function nextReferenceNumber(): string
    {
        $year = now()->year;

        return DB::transaction(function () use ($year) {
            $sequence = ReferenceSequence::where('scope', 'grievance')->where('year', $year)->lockForUpdate()->first();

            if (! $sequence) {
                ReferenceSequence::create(['scope' => 'grievance', 'year' => $year, 'last_number' => 0]);
                $sequence = ReferenceSequence::where('scope', 'grievance')->where('year', $year)->lockForUpdate()->first();
            }

            $sequence->increment('last_number');

            return sprintf('GRM-%d-%06d', $year, $sequence->last_number);
        });
    }

    public function nextTrackingNumber(): string
    {
        do {
            $trackingNumber = 'TRK-'.strtoupper(Str::random(15));
        } while (Grievance::where('tracking_no', $trackingNumber)->exists());

        return $trackingNumber;
    }

    protected function filtered(array $filters): Builder
    {
        return Grievance::query()
            ->with(['category', 'channel', 'district'])
            ->when($filters['channel_id'] ?? null, fn ($q, $v) => $q->where('channel_id', $v))
            ->when($filters['channel'] ?? null, fn ($q, $v) => $q->whereHas('channel', fn ($q2) => $q2->where('code', $v)))
            ->when($filters['priority'] ?? null, fn ($q, $v) => $v === 'medium'
                ? $q->whereIn('priority', ['medium', 'normal'])
                : $q->where('priority', $v))
            ->when($filters['project_id'] ?? null, fn ($q, $v) => $q->where('project_id', $v))
            ->when($filters['status'] ?? null, fn ($q, $v) => is_array($v) ? $q->whereIn('status', $v) : $q->where('status', $v))
            ->when($filters['exclude_statuses'] ?? null, fn ($q, $statuses) => $q->whereNotIn('status', $statuses))
            ->when($filters['resolution_approved_by'] ?? null, fn ($q, $userId) => $q->whereHas(
                'resolutions',
                fn ($resolutions) => $resolutions
                    ->where('approved_by', $userId)
                    ->whereNotNull('approved_at'),
            ))
            ->when($filters['workflow_actionable_by'] ?? null, fn ($q, $user) => app(PendingGrievanceQueueService::class)
                ->constrain($q, $user))
            ->when($filters['category_id'] ?? null, fn ($q, $v) => $q->where('grievance_category_id', $v))
            ->when($filters['district_id'] ?? null, fn ($q, $v) => $q->where(function ($query) use ($v) {
                $query->where('district_id', $v)
                    ->orWhereHas('project', fn ($project) => $project->where('district_id', $v));
            }))
            ->when($filters['division_id'] ?? null, fn ($q, $v) => $q->where(function ($query) use ($v) {
                $query->where('division_id', $v)
                    ->orWhereHas('project', fn ($project) => $project->where('division_id', $v));
            }))
            ->when($filters['scope_division_id'] ?? null, fn ($q, $v) => $q->where(function ($query) use ($v) {
                $query->where('division_id', $v)
                    ->orWhereHas('project', fn ($project) => $project->where('division_id', $v));
            }))
            ->when($filters['section_id'] ?? null, fn ($q, $v) => $q->where('section_id', $v))
            ->when($filters['assigned_officer_id'] ?? null, fn ($q, $v) => $q->where('assigned_officer_id', $v))
            ->when($filters['workflow_forwarded_by_user_id'] ?? null, fn ($q, $userId) => $q->whereHas(
                'workflowActions',
                fn ($actions) => $actions
                    ->where('actor_id', $userId)
                    ->where('decision', 'approve'),
            ))
            ->when($filters['terminal_assigned_to'] ?? null, fn ($q, $v) => $q->where(function ($query) use ($v) {
                $query->whereNotIn('status', ['resolved', 'closed'])
                    ->orWhere('assigned_officer_id', $v);
            }))
            ->when($filters['pending_no_division'] ?? false, fn ($q) => $q->whereNull('division_id'))
            ->when($filters['date_from'] ?? null, fn ($q, $v) => $q->whereDate('created_at', '>=', $v))
            ->when($filters['date_to'] ?? null, fn ($q, $v) => $q->whereDate('created_at', '<=', $v))
            ->when($filters['search'] ?? null, fn ($q, $v) => $q->where(function ($q2) use ($v) {
                $q2->where('reference_no', 'like', "%{$v}%")
                    ->orWhere('tracking_no', 'like', "%{$v}%")
                    ->orWhere('complainant_phone', 'like', "%{$v}%")
                    ->orWhere('description', 'like', "%{$v}%");
            }));
    }

    public function paginate(array $filters = [], int $perPage = 20): LengthAwarePaginator
    {
        return $this->filtered($filters)->latest()->paginate($perPage)->withQueryString();
    }

    public function queryForExport(array $filters = []): Builder
    {
        return $this->filtered($filters)->latest();
    }

    public function findMany(array $ids): Collection
    {
        return Grievance::whereIn('id', $ids)->get();
    }

    public function bulkDelete(array $ids): int
    {
        // Query-builder deletes bypass Eloquent events and therefore bypass
        // the immutable audit record created by OwenIt auditing.
        return Grievance::whereIn('id', $ids)->get()->each->delete()->count();
    }

    public function recordStatus(Grievance $grievance, ?string $from, string $to, ?int $actorId = null, ?string $actorRole = null, ?string $reason = null): void
    {
        GrievanceStatusHistory::create([
            'grievance_id' => $grievance->id,
            'from_status' => $from,
            'to_status' => $to,
            'actor_id' => $actorId,
            'actor_role' => $actorRole,
            'reason' => $reason,
        ]);

        $actor = $actorId ? User::find($actorId) : null;

        $activity = activity('grievance')
            ->performedOn($grievance)
            ->event('status_changed')
            ->withProperties([
                'from_status' => $from,
                'to_status' => $to,
                'actor_role' => $actorRole,
                'reason' => $reason,
                'division_id' => $grievance->division_id,
                'section_id' => $grievance->section_id,
                'assigned_officer_id' => $grievance->assigned_officer_id,
            ]);

        if ($actor) {
            $activity->causedBy($actor);
        }

        $activity->log("Grievance {$grievance->display_number} changed from {$from} to {$to}.");

        if ($from !== $to || $from === null) {
            app(GrievanceCommunicationService::class)->queueStatusUpdate(
                $grievance->refresh(),
                $from,
                $to,
                $reason,
            );
        }
    }
    // EloquentGrievanceRepository

    public function findForTracking(string $referenceNo, ?string $contact): ?Grievance
    {
        $referenceNo = strtoupper(trim($referenceNo));
        $grievance = $this->findByPublicIdentifier($referenceNo);

        if ($grievance) {
            if ($grievance->is_anonymous) {
                return $grievance;
            }

            return $contact && $this->contactMatchesGrievance($grievance, $contact)
                ? $grievance
                : null;
        }

        $contactLookup = trim($referenceNo);
        $contactQuery = Grievance::query()->where('is_anonymous', false);

        if (str_contains($contactLookup, '@')) {
            $contactQuery->whereRaw('LOWER(complainant_email) = ?', [strtolower($contactLookup)]);
        } else {
            $normalizedPhone = $this->normalizePhone($contactLookup);

            if (strlen($normalizedPhone) < 8) {
                return null;
            }

            $phoneSuffix = substr($normalizedPhone, -4);
            $contactQuery->where(function ($query) use ($phoneSuffix) {
                $query->where('complainant_phone', 'like', "%{$phoneSuffix}%")
                    ->orWhere('complainant_mobile_phone', 'like', "%{$phoneSuffix}%");
            });
        }

        $matches = $contactQuery->get()
            ->filter(fn (Grievance $candidate) => $this->contactMatchesGrievance($candidate, $contactLookup));

        if ($matches->count() !== 1) {
            return null;
        }

        return $this->findByPublicIdentifier((string) $matches->first()->tracking_no);
    }

    protected function findByPublicIdentifier(string $identifier): ?Grievance
    {
        return Grievance::with([
            'category',
            'channel',
            'district',
            'division',
            'section',
            'statusHistories',
            'messages',
            'resolutions',
            'workflowActions.fromStep',
            'workflowActions.toStep',
            'workflowActions.actor.roles',
        ])
            ->where(fn ($query) => $query
                ->whereRaw('UPPER(tracking_no) = ?', [strtoupper(trim($identifier))])
                ->orWhereRaw('UPPER(reference_no) = ?', [strtoupper(trim($identifier))]))
            ->first();
    }

    protected function contactMatchesGrievance(Grievance $grievance, string $contact): bool
    {
        $contact = trim($contact);
        $matchesPhone = $grievance->complainant_phone
            && $this->phoneNumbersMatch($grievance->complainant_phone, $contact);
        $matchesMobile = $grievance->complainant_mobile_phone
            && $this->phoneNumbersMatch($grievance->complainant_mobile_phone, $contact);
        $matchesEmail = $grievance->complainant_email
            && strcasecmp($grievance->complainant_email, $contact) === 0;

        return (bool) ($matchesPhone || $matchesMobile || $matchesEmail);
    }

    protected function phoneNumbersMatch(string $stored, string $provided): bool
    {
        $storedDigits = $this->normalizePhone($stored);
        $providedDigits = $this->normalizePhone($provided);

        return strlen($storedDigits) >= 8
            && strlen($providedDigits) >= 8
            && substr($storedDigits, -8) === substr($providedDigits, -8);
    }

    protected function normalizePhone(string $phone): string
    {
        return preg_replace('/\D+/', '', $phone);
    }

    public function addMessage(Grievance $grievance, string $sender, ?int $userId, string $body): GrievanceMessage
    {
        return $grievance->messages()->create(['sender' => $sender, 'user_id' => $userId, 'body' => $body]);
    }

    public function rate(Grievance $grievance, int $rating): Grievance
    {
        $grievance->update(['satisfaction_rating' => $rating]);

        return $grievance;
    }

    public function recordComplainantSatisfaction(Grievance $grievance, string $satisfaction): bool
    {
        return DB::transaction(function () use ($grievance, $satisfaction): bool {
            $recordedAt = now();
            $updated = Grievance::query()
                ->whereKey($grievance->getKey())
                ->whereNull('complainant_satisfaction')
                ->update([
                    'complainant_satisfaction' => $satisfaction,
                    'complainant_satisfaction_at' => $recordedAt,
                ]) === 1;

            if ($updated && $satisfaction === 'satisfied') {
                $grievance->resolutions()
                    ->whereNotNull('approved_at')
                    ->latest('approved_at')
                    ->first()
                    ?->update(['complainant_confirmed_at' => $recordedAt]);
            }

            return $updated;
        });
    }
    // EloquentGrievanceRepository

    public function queueForDirector(int $perPage = 20): LengthAwarePaginator
    {
        return Grievance::query()
            ->with(['category', 'channel', 'district'])
            ->whereIn('status', ['submitted', 'reallocation_required'])
            ->whereNull('division_id')
            ->oldest() // FIFO — oldest unallocated first
            ->paginate($perPage);
    }

    public function queueForDivision(int $divisionId, int $perPage = 20): LengthAwarePaginator
    {
        return Grievance::query()
            ->with(['category', 'channel', 'district'])
            ->where('status', 'allocated_division')
            ->where('division_id', $divisionId)
            ->oldest()
            ->paginate($perPage);
    }

    public function queueForSection(int $sectionId, int $perPage = 20): LengthAwarePaginator
    {
        return Grievance::query()
            ->with(['category', 'channel', 'district'])
            ->where('status', 'allocated_section')
            ->where('section_id', $sectionId)
            ->oldest()
            ->paginate($perPage);
    }
}
