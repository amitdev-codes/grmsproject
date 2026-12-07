<?php

namespace Modules\Grievance\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Modules\Grievance\Enums\GrievanceStatus;
use Modules\Grievance\Models\Grievance;

class GrievanceResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'reference_no' => $this->reference_no,
            'tracking_no' => $this->tracking_no,
            'complainant_acknowledged' => $this->complainant_acknowledged,
            'complainant_acknowledged_at' => $this->complainant_acknowledged_at?->toIso8601String(),
            'complainant_signature_name' => $this->complainant_signature_name,
            'complainant_signature_date' => $this->complainant_signature_date?->format('Y-m-d'),
            'formally_registered_at' => $this->formally_registered_at?->toIso8601String(),
            'complainant_satisfaction' => $this->complainant_satisfaction,
            'complainant_satisfaction_at' => $this->complainant_satisfaction_at?->toIso8601String(),
            'description' => $this->description,
            'remarks' => $this->closed_reason,
            'status' => $this->status,
            'status_label' => GrievanceStatus::tryFrom($this->status)?->label() ?? str_replace('_', ' ', ucfirst($this->status)),
            'priority' => $this->priority,
            'is_anonymous' => $this->is_anonymous,
            'complainant_name' => $this->complainant_name,
            'complainant_phone' => $this->complainant_phone,
            'complainant_email' => $this->complainant_email,
            'complainant_title' => $this->complainant_title,
            'complainant_first_name' => $this->complainant_first_name,
            'complainant_surname' => $this->complainant_surname,
            'complainant_address' => $this->complainant_address,
            'complainant_postcode' => $this->complainant_postcode,
            'complainant_mobile_phone' => $this->complainant_mobile_phone,
            'preferred_contact_method' => $this->preferred_contact_method,
            'informal_resolution_attempted' => $this->informal_resolution_attempted,
            'informal_resolution_details' => $this->informal_resolution_details,
            'is_previously_lodged' => $this->is_previously_lodged,
            'previous_grievance_details' => $this->previous_grievance_details,
            'lodged_with_other_agency' => $this->lodged_with_other_agency,
            'other_agency_name' => $this->other_agency_name,
            'incident_date' => $this->incident_date?->format('Y-m-d'),
            'people_involved' => $this->people_involved,
            'requested_resolution' => $this->requested_resolution,
            'location_description' => $this->location_description,
            'latitude' => $this->latitude,
            'longitude' => $this->longitude,
            'category' => $this->whenLoaded('category', fn () => [
                'id' => $this->category->id, 'code' => $this->category->code, 'name_en' => $this->category->name_en,
            ]),
            'channel' => $this->whenLoaded('channel', fn () => [
                'id' => $this->channel->id, 'code' => $this->channel->code, 'name' => $this->channel->name,
            ]),
            'district' => $this->whenLoaded('district', fn () => $this->district ? [
                'id' => $this->district->id, 'name' => $this->district->name,
            ] : null),
            'division' => $this->whenLoaded('division', fn () => $this->division ? [
                'id' => $this->division->id, 'name' => $this->division->name,
            ] : null),
            'section' => $this->whenLoaded('section', fn () => $this->section ? [
                'id' => $this->section->id, 'name' => $this->section->name,
            ] : null),
            'project' => $this->whenLoaded('project', fn () => $this->project ? [
                'id' => $this->project->id,
                'title' => $this->project->title,
                'district_id' => $this->project->district_id,
                'division_id' => $this->project->division_id,
                'project_type' => $this->project->projectType ? [
                    'category' => $this->project->projectType->category,
                    'assigned_role' => $this->project->projectType->assigned_role,
                    'office' => $this->project->projectType->office,
                ] : null,
            ] : null),
            'source_grievance' => $this->whenLoaded('sourceGrievance', fn () => $this->sourceGrievance ? [
                'id' => $this->sourceGrievance->id,
                'reference_no' => $this->sourceGrievance->reference_no,
                'tracking_no' => $this->sourceGrievance->tracking_no,
                'description' => $this->sourceGrievance->description,
            ] : null),
            'assigned_officer_id' => $this->assigned_officer_id,
            'registered_by' => $this->registered_by,
            'assigned_officer' => $this->whenLoaded('assignedOfficer', fn () => $this->assignedOfficer ? [
                'id' => $this->assignedOfficer->id,
                'name' => $this->assignedOfficer->name,
                'designation' => $this->assignedOfficer->roles->pluck('name')->join(', '),
            ] : null),
            'current_workflow_step' => $this->whenLoaded('currentWorkflowStep', fn () => $this->currentWorkflowStep ? [
                'id' => $this->currentWorkflowStep->id,
                'name' => $this->currentWorkflowStep->name,
                'role_name' => $this->currentWorkflowStep->role_name,
                'action_type' => $this->currentWorkflowStep->action_type,
                'approver' => $this->currentWorkflowStep->approverUser ? [
                    'id' => $this->currentWorkflowStep->approverUser->id,
                    'name' => $this->currentWorkflowStep->approverUser->name,
                ] : null,
                'pending_with' => $this->currentWorkflowStep->approverUser?->name
                    ?? match ($this->currentWorkflowStep->action_type) {
                        'allocate_division' => $this->currentWorkflowStep->role_name,
                        'allocate_section' => $this->division?->name ?? $this->currentWorkflowStep->role_name,
                        'review', 'prepare_resolution', 'investigation' => $this->assignedOfficer?->name
                            ?? $this->section?->name
                            ?? $this->currentWorkflowStep->role_name,
                        'assign_officer' => $this->assignedOfficer?->name ?? $this->currentWorkflowStep->role_name,
                        'acknowledge' => $this->assignedOfficer?->name
                            ?? $this->currentWorkflowStep->role_name,
                        default => $this->currentWorkflowStep->role_name ?? 'Unassigned',
                    },
                'pending_users' => $this->workflow_pending_users ?? [],
            ] : null),
            'case_management' => $this->whenLoaded('caseManagement', fn () => $this->caseManagement?->toArray()),
            'attachments' => $this->getMedia(Grievance::MEDIA_COLLECTION)->map(fn ($m) => [
                'id' => $m->id,
                'name' => $m->name,
                'file_name' => $m->file_name,
                'mime_type' => $m->mime_type,
                'size' => $m->size,
                'url' => $m->getUrl(),
                'thumb_url' => $m->hasGeneratedConversion('thumb') ? $m->getUrl('thumb') : $m->getUrl(),
            ]),
            'status_histories' => $this->whenLoaded('statusHistories', fn () => $this->statusHistories->map(fn ($history) => [
                'id' => $history->id,
                'from_status' => $history->from_status,
                'to_status' => $history->to_status,
                'to_status_label' => GrievanceStatus::tryFrom($history->to_status)?->label() ?? str_replace('_', ' ', ucfirst($history->to_status)),
                'actor_role' => $history->actor_role,
                'reason' => $history->reason,
                'created_at' => $history->created_at,
            ])),
            'created_at' => $this->created_at,
        ];
    }
}
