<?php

namespace Modules\Grievance\Http\Resources;

use DateTimeInterface;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Modules\Grievance\Enums\GrievanceStatus;
use Modules\Grievance\Models\Grievance;

class GrievanceTrackingResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'tracking_number' => $this->tracking_no,
            'reference_number' => $this->reference_no,
            'status' => $this->status,
            'current_stage' => GrievanceStatus::tryFrom($this->status)?->label() ?? str_replace('_', ' ', ucfirst($this->status)),
            'priority' => $this->priority,
            'category_name' => $this->category?->name_en,
            'division_name' => $this->division?->name ?? null,
            'section_name' => $this->section?->name ?? null,
            'description' => $this->description,
            'location_description' => $this->location_description,
            'sla_due_at' => $this->sla_due_at?->toIso8601String(),
            'satisfaction_rating' => $this->satisfaction_rating,
            'complainant_satisfaction' => $this->complainant_satisfaction,
            'complainant_satisfaction_at' => $this->complainant_satisfaction_at?->toIso8601String(),
            'history' => $this->statusHistories->map(fn ($h) => [
                'id' => $h->id,
                'from_status' => $h->from_status,
                'to_status' => $h->to_status,
                'stage' => GrievanceStatus::tryFrom($h->to_status)?->label() ?? str_replace('_', ' ', ucfirst($h->to_status)),
                'note' => $h->reason,
                'changed_at' => $h->created_at->toIso8601String(),
            ]),
            'timeline' => $this->buildTimeline(),
            'messages' => $this->messages->map(fn ($m) => [
                'id' => $m->id,
                'sender' => $m->sender,
                'body' => $m->body,
                'created_at' => $m->created_at->toIso8601String(),
            ]),
            'escalation' => null, // populated once the movement/escalation module exists
            'resolution' => $this->resolutions->sortByDesc('created_at')->first()?->only([
                'id', 'document_type', 'resolution_text', 'approved_at', 'complainant_confirmed_at',
            ]),
            'attachments' => $this->getMedia(Grievance::MEDIA_COLLECTION)->map(fn ($m) => [
                'id' => $m->id,
                'url' => $m->getUrl(),
                'original_filename' => $m->file_name,
            ]),
        ];
    }

    /**
     * @return array<int, array{
     *     id: string,
     *     kind: string,
     *     status: string|null,
     *     stage: string,
     *     actor_role: string|null,
     *     note: string|null,
     *     changed_at: string
     * }>
     */
    private function buildTimeline(): array
    {
        $actions = $this->workflowActions->sortBy([
            ['created_at', 'asc'],
            ['id', 'asc'],
        ])->values();
        $hasAcknowledgementAction = $actions->contains(
            fn ($action): bool => filled($action->data['acknowledgement_date'] ?? null),
        );
        // Workflow status history is written alongside its action and may differ by a few seconds.
        $matchesAction = function ($history, callable $matches) use ($actions): bool {
            if (! $history->actor_id || ! $history->created_at) {
                return false;
            }

            return $actions->contains(function ($action) use ($history, $matches): bool {
                if (
                    (int) $action->actor_id !== (int) $history->actor_id
                    || ! $action->created_at
                    || abs($action->created_at->getTimestamp() - $history->created_at->getTimestamp()) > 5
                ) {
                    return false;
                }

                return $matches($action);
            });
        };

        $entries = [];
        $sequence = 0;
        $append = function (
            string $kind,
            ?string $status,
            string $stage,
            ?string $actorRole,
            ?DateTimeInterface $changedAt,
            ?string $note = null,
        ) use (&$entries, &$sequence): void {
            if (! $changedAt) {
                return;
            }

            $entries[] = [
                'id' => "{$kind}-{$sequence}",
                'kind' => $kind,
                'status' => $status,
                'stage' => $stage,
                'actor_role' => $actorRole,
                'note' => $note,
                'changed_at' => $changedAt->format(DateTimeInterface::ATOM),
                '_sort_time' => (int) $changedAt->format('U'),
                '_sequence' => $sequence++,
            ];
        };

        $registrationAction = $actions->first(
            fn ($action): bool => (int) $action->actor_id === (int) $this->formally_registered_by
                && in_array($action->fromStep?->action_type, ['assign_officer', 'screen_allocate'], true),
        );

        foreach ($this->statusHistories as $history) {
            if (
                $history->to_status === 'assigned_officer'
                && $this->formally_registered_at
                && $this->formally_registered_by
                && $history->actor_id
                && $history->created_at
                && (int) $history->actor_id === (int) $this->formally_registered_by
                && abs($history->created_at->getTimestamp() - $this->formally_registered_at->getTimestamp()) <= 5
            ) {
                continue;
            }
            if ($history->to_status === 'acknowledged' && $matchesAction(
                $history,
                fn ($action): bool => filled($action->data['acknowledgement_date'] ?? null),
            )) {
                continue;
            }
            if ($history->to_status === 'in_progress' && $matchesAction(
                $history,
                fn ($action): bool => $action->to_step_id
                    && (int) $action->to_step_id !== (int) $action->from_step_id
                    && $action->toStep?->action_type !== 'final_approval',
            )) {
                continue;
            }
            if ($history->to_status === 'pending_approval' && $matchesAction(
                $history,
                fn ($action): bool => $action->toStep?->action_type === 'final_approval',
            )) {
                continue;
            }
            if ($history->to_status === 'resolved' && $matchesAction(
                $history,
                fn ($action): bool => $action->fromStep?->action_type === 'final_approval'
                    && $action->decision === 'approve',
            )) {
                continue;
            }
            if (! $history->created_at) {
                continue;
            }

            $append(
                'status',
                $history->to_status,
                GrievanceStatus::tryFrom($history->to_status)?->label()
                    ?? str_replace('_', ' ', ucfirst($history->to_status)),
                $history->actor_role,
                $history->created_at,
                $history->reason,
            );
        }

        if ($this->formally_registered_at) {
            $registeredByRole = $registrationAction?->fromStep?->role_name
                ?? $this->statusHistories
                    ->first(fn ($history): bool => $history->actor_id === $this->formally_registered_by)
                    ?->actor_role;
            $append(
                'registered',
                'assigned_officer',
                'Registered',
                $registeredByRole,
                $registrationAction?->created_at ?? $this->formally_registered_at,
            );
        }

        $assignedRoles = [];
        foreach ($actions as $action) {
            $data = $action->data ?? [];
            $step = $action->fromStep;
            $stepType = $step?->action_type;
            $actorRole = $step?->role_name
                ?? ($assignedRoles[(string) $action->actor_id] ?? null)
                ?? $action->actor?->roles?->pluck('name')->first();

            if (filled($data['acknowledgement_date'] ?? null)) {
                $append(
                    'acknowledged',
                    'acknowledged',
                    'Acknowledged',
                    $actorRole,
                    $action->created_at,
                );
            }

            if (! in_array($stepType, ['assign_officer', 'acknowledge', 'final_approval'], true)) {
                $append(
                    'workflow',
                    null,
                    $step?->name ?? 'Workflow update',
                    $actorRole,
                    $action->created_at,
                );
            }

            $isHandover = $action->to_step_id
                && (int) $action->to_step_id !== (int) $action->from_step_id;
            $targetRole = $data['officer_role'] ?? $action->toStep?->role_name;
            if ($isHandover && is_string($targetRole) && $targetRole !== '') {
                $targetStatus = $action->toStep?->action_type === 'final_approval'
                    ? 'pending_approval'
                    : 'in_progress';
                $append(
                    $targetStatus === 'pending_approval' ? 'status' : 'in_progress',
                    $targetStatus,
                    GrievanceStatus::tryFrom($targetStatus)?->label() ?? ucfirst($targetStatus),
                    $targetRole,
                    $action->created_at,
                );
            }

            if (isset($data['officer_id'], $data['officer_role']) && is_string($data['officer_role'])) {
                $assignedRoles[(string) $data['officer_id']] = $data['officer_role'];
            }

            if ($stepType === 'final_approval') {
                $append(
                    'workflow',
                    $action->decision === 'approve' ? 'resolved' : 'in_progress',
                    $step?->name ?? 'Final approval',
                    $actorRole,
                    $action->created_at,
                );
            }
        }

        if (! $hasAcknowledgementAction) {
            $acknowledgementHistory = $this->statusHistories->first(
                fn ($history): bool => $history->to_status === 'acknowledged',
            );
            if ($acknowledgementHistory) {
                $append(
                    'acknowledged',
                    'acknowledged',
                    'Acknowledged',
                    $acknowledgementHistory->actor_role,
                    $acknowledgementHistory->created_at,
                );
            } elseif ($this->acknowledged_at instanceof DateTimeInterface) {
                $append(
                    'acknowledged',
                    'acknowledged',
                    'Acknowledged',
                    null,
                    $this->acknowledged_at,
                );
            }
        }

        usort($entries, fn (array $left, array $right): int => (
            $left['_sort_time'] <=> $right['_sort_time']
        ) ?: ($left['_sequence'] <=> $right['_sequence']));

        return array_map(static function (array $entry): array {
            unset($entry['_sort_time'], $entry['_sequence']);

            return $entry;
        }, $entries);
    }
}
