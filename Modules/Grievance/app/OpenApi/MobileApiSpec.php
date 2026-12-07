<?php

namespace Modules\Grievance\OpenApi;

use OpenApi\Attributes as OA;

#[OA\Info(
    title: 'GRMS Mobile Public API',
    version: '1.0.0',
    description: 'Unauthenticated mobile app API. Suggested flow: GET /mobile/landing for branding, charts, categories, districts, and divisions; GET /mobile/projects?district_id={id} when a project should be linked; GET /mobile/captcha immediately before lodging; POST /mobile/grievances as JSON or multipart/form-data; then POST /mobile/grievances/track with the returned tracking_number. Tracking requires the lodging phone or email for named grievances. GET /analytics/summary provides the public charts independently of the landing bundle.',
)]
#[OA\Server(url: '/api/v1', description: 'This application')]
final class MobileApiSpec {}
