# Grievance Workflow

The default grievance workflow is configurable in the workflow-step administration page. The seeded sequence is:

| Step | Responsibility | Action |
| --- | --- | --- |
| 1. Intake and informal resolution | RD Officer | Record the informal outcome; resolve when successful or return to formal submission when unresolved. |
| 2. Formal submission | Area-assigned Helpdesk Officer | Review and complete formal case registration. |
| 3. Registration, screening and allocation | Responsible Manager | Confirm severity and repeat-case information, select a division and section, and assign an Investigator. |
| 4. Acknowledgement | Assigned Investigator | Acknowledge receipt and start the investigation. |
| 5. Investigation and resolution proposal | Assigned Investigator | Record findings and evidence, submit a resolution draft, and propose corrective action. |
| 6. Decision and approval | GRC Chair | Approve the Investigator's resolution draft or escalate an unresolved case. |
| 7. Notification, closure and satisfaction | Contractor CLO | Communicate and verify the outcome, record satisfaction, and advise of external-review options when needed. |
| 8. Escalation and external review | RD E&S Unit | Record whether external review was requested and referral details, if applicable. |
| 9. Performance monitoring and reporting | Executive | Record monitoring notes and close the workflow for reporting. |

## Geographic Helpdesk routing

The grievance stores its district, routed division and section. When it enters the formal-submission step, the system selects one active Helpdesk Officer and sets that user's ID as the assigned officer. The matching order is:

1. Same district.
2. Same section.
3. Same division.
4. An officer with no geographic scope.
5. Any remaining active Helpdesk Officer as an operational fallback.

Among officers at the same matching level, the system prefers the person with the fewest active assigned grievances, then uses user ID for a stable tie-break. Only the selected officer receives the action-required notification and can perform the formal review. The same owner is used in the pending queue and the grievance's displayed workflow recipients. If there are no active Helpdesk Officers, the transition is rejected with an actionable error instead of leaving the case unassigned.

The seeded fixed Helpdesk account is scoped to Berea district, Northern Region division and Berea Section. Additional seeded staff accounts receive their configured geographic scope from `UserSeeder`; production accounts should likewise have appropriate district, division and section assignments.

## Investigator assignment and resolution

At screening/allocation, only active users with the Investigator role are eligible. The Responsible Manager selects an Investigator within the selected division/section or an Investigator without an assigned area. The assignment is persisted on the grievance. The acknowledgement and investigation steps are restricted to that assigned Investigator, not every user who holds the role.

The Investigator submits the resolution as a draft. This does not resolve or close the grievance. The GRC Chair's decision-approval action requires that draft, stamps its approver and approval time, and advances the case to Contractor CLO follow-up. The CLO records acceptance and satisfaction; an unsatisfied complainant is advised of external-review options and routed to the external-review step. The final monitoring/reporting step records notes and closes the workflow. AI does not classify, route, investigate, or decide individual grievances; its use is limited to requested summaries of aggregate dashboard/report data.

## Registration and runtime

All intake channels use `GrievanceIntakeData` and the grievance registration service. The selected category (or the human-review “Other” category when none is selected) and district determine the division/section routing. A newly registered grievance begins at the first active configured workflow step. The currently configured step, role or explicit approver, required permission, assignment and organization scope determine who can act. Workflow history, assignment records and database notifications preserve each handoff.

Rejection routing follows each step's configured rejection action and target. Returning to formal submission selects a new area-matched Helpdesk Officer. Returning to screening clears the Investigator assignment so the manager can allocate the case again.

## Policy resolution routes and Appendix 4

The policy chart has two internal resolution routes: staff attempt an informal resolution first; an unresolved concern is submitted for formal case management. A successful informal outcome is recorded and proceeds to monitoring, while an unsuccessful informal attempt returns to formal submission. If a complainant is not satisfied with the formal outcome, the case proceeds to the external-review-options step; if no external review is requested, the register/monitoring step closes the internal process.

The dynamic steps implement the policy's receiving, acknowledging, investigating and reporting sequence. Appendix 4 data is persisted in the one-to-one `grievance_case_managements` record and remains auditable in each workflow action's submitted data:

| Workflow action | Appendix 4 information captured |
| --- | --- |
| Informal resolution | Outcome and whether the complainant was satisfied; complainant/contact and grievance type remain on the grievance record. |
| Helpdesk formal submission | Receipt date, lodging method, register status/reason, grievance type and nature, and relevant manager. |
| Screening/allocation | Appropriate division/section check, referral details, responsible manager, investigator and allocation notes. The division, section and reference number remain on the grievance. |
| Acknowledgement | Acknowledgement date, standard/complex timeframe, due date, information sufficiency and any request for additional information. |
| Investigation | Investigation strategy, key stages, recommendation selections, and recommendation details. |
| Decision approval | Approval status, reason if not approved, and decision. |
| Notification/closure | Decision communication date, complainant satisfaction and notice of external-review rights. |
| External-review step | Whether external review was requested and the authority/date, if referred. |
| Monitoring | Register update status/reason and Help Desk notes. |

Structured fields are saved alongside the existing grievance/resolution records; this does not replace configurable step ordering, roles, approvals or return targets.

## Appendix 3 intake and route records

The staff registration form captures Appendix 3 complainant/contact details, prior informal resolution attempts, previous grievances and other agencies, incident date/location/involved people, the grievance description, and the requested outcome. Personal contact details are optional and are omitted when a grievance is anonymous. The selected intake channel is preserved when the shared `GrievanceIntakeData` service creates the case.

Informal and formal grievances remain one grievance record and share the configured workflow. `grievance_case_managements.resolution_route` records whether the case resolved informally or entered formal case management; separate grievance tables are not needed. At formal Helpdesk handoff, the officer records that the complainant reviewed the statement of truth and indicates whether a signature is available. If available, a private PDF/image of the signed Appendix 3 form and its date are required. If unavailable, the officer records why. The upload is stored as a typed workflow document (`signed_appendix_three`) and remains available through the existing authorized private-download route.

After changing seeded roles, permissions, fixed account scopes or default workflow steps, rerun the appropriate User Management and Grievance database seeders.

## Main implementation locations

- `Modules/Grievance/app/Services/GrievanceRegistrationService.php`: intake, geographic routing and first-step setup.
- `Modules/Grievance/app/Services/HelpdeskOfficerAssignmentService.php`: active Helpdesk selection and workload-aware geographic matching.
- `Modules/Grievance/app/Services/GrievanceWorkflowService.php`: workflow transitions, authorization, Investigator resolution drafts and notifications.
- `Modules/Grievance/app/Services/PendingGrievanceQueueService.php`: actionable queue visibility and ownership filtering.
- `Modules/Grievance/database/seeders/GrievanceWorkflowSeeder.php`: default nine-step workflow.
- `Modules/UserManagement/database/seeders/UserSeeder.php`: seeded staff roles and geographic scopes.
