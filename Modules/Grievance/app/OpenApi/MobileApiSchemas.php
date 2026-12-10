<?php

namespace Modules\Grievance\OpenApi;

use OpenApi\Attributes as OA;

#[OA\Schema(schema: 'MobileCaptchaResponse', type: 'object', properties: [
    new OA\Property(property: 'provider', type: 'string', enum: ['local', 'cloudflare_turnstile']),
    new OA\Property(property: 'challenge_id', type: 'string', description: 'Present for local challenges.'),
    new OA\Property(property: 'question', type: 'string', description: 'Present for local challenges.'),
    new OA\Property(property: 'expires_in_seconds', type: 'integer', description: 'Present for local challenges.'),
    new OA\Property(property: 'site_key', type: 'string', description: 'Present for Cloudflare Turnstile.'),
])]

#[OA\Schema(schema: 'MobileCategory', type: 'object', properties: [
    new OA\Property(property: 'id', type: 'integer'),
    new OA\Property(property: 'name', type: 'string'),
    new OA\Property(property: 'name_st', type: 'string', nullable: true),
    new OA\Property(property: 'slug', type: 'string'),
    new OA\Property(property: 'icon', type: 'string', nullable: true),
    new OA\Property(property: 'is_sensitive', type: 'boolean'),
    new OA\Property(property: 'division_id', type: 'integer', nullable: true),
    new OA\Property(property: 'form_fields', type: 'object', nullable: true, additionalProperties: true),
])]

#[OA\Schema(schema: 'MobileDistrict', type: 'object', properties: [
    new OA\Property(property: 'id', type: 'integer'),
    new OA\Property(property: 'name', type: 'string'),
    new OA\Property(property: 'name_st', type: 'string', nullable: true),
    new OA\Property(property: 'division_id', type: 'integer', nullable: true),
    new OA\Property(property: 'division_name', type: 'string', nullable: true),
])]

#[OA\Schema(schema: 'MobileDivision', type: 'object', properties: [
    new OA\Property(property: 'id', type: 'integer'),
    new OA\Property(property: 'name', type: 'string'),
    new OA\Property(property: 'name_st', type: 'string', nullable: true),
    new OA\Property(property: 'districts', type: 'array', items: new OA\Items(type: 'object', properties: [
        new OA\Property(property: 'id', type: 'integer'),
        new OA\Property(property: 'name', type: 'string'),
    ])),
])]

#[OA\Schema(schema: 'MobileProject', type: 'object', properties: [
    new OA\Property(property: 'id', type: 'integer'),
    new OA\Property(property: 'title', type: 'string'),
    new OA\Property(property: 'code', type: 'string', nullable: true),
    new OA\Property(property: 'district_id', type: 'integer', nullable: true),
    new OA\Property(property: 'district_name', type: 'string', nullable: true),
    new OA\Property(property: 'division_id', type: 'integer', nullable: true),
    new OA\Property(property: 'division_name', type: 'string', nullable: true),
    new OA\Property(property: 'project_type', type: 'string', nullable: true),
])]

#[OA\Schema(schema: 'ReferenceListResponse', type: 'object', properties: [
    new OA\Property(property: 'data', type: 'array', items: new OA\Items(type: 'object')),
])]

#[OA\Schema(schema: 'MobileLandingResponse', type: 'object', properties: [
    new OA\Property(property: 'data', type: 'object', properties: [
        new OA\Property(property: 'application_name', type: 'string'),
        new OA\Property(property: 'tagline', type: 'string', nullable: true),
        new OA\Property(property: 'reports', ref: '#/components/schemas/MobileChartSummary'),
        new OA\Property(property: 'categories', type: 'array', items: new OA\Items(ref: '#/components/schemas/MobileCategory')),
        new OA\Property(property: 'districts', type: 'array', items: new OA\Items(ref: '#/components/schemas/MobileDistrict')),
        new OA\Property(property: 'divisions', type: 'array', items: new OA\Items(ref: '#/components/schemas/MobileDivision')),
    ]),
])]

#[OA\Schema(schema: 'MobileChartSummary', type: 'object', properties: [
    new OA\Property(property: 'year', type: 'integer'),
    new OA\Property(property: 'total', type: 'integer'),
    new OA\Property(property: 'resolutionRate', type: 'number', format: 'float'),
    new OA\Property(property: 'monthly', type: 'array', items: new OA\Items(type: 'object', properties: [
        new OA\Property(property: 'month', type: 'string'),
        new OA\Property(property: 'received', type: 'integer'),
        new OA\Property(property: 'resolved', type: 'integer'),
    ])),
    new OA\Property(property: 'status', type: 'array', items: new OA\Items(type: 'object', properties: [
        new OA\Property(property: 'key', type: 'string'),
        new OA\Property(property: 'value', type: 'integer'),
    ])),
    new OA\Property(property: 'channels', type: 'array', items: new OA\Items(type: 'object', properties: [
        new OA\Property(property: 'name', type: 'string'),
        new OA\Property(property: 'value', type: 'integer'),
    ])),
    new OA\Property(property: 'categories', type: 'array', items: new OA\Items(type: 'object', properties: [
        new OA\Property(property: 'name', type: 'string'),
        new OA\Property(property: 'value', type: 'integer'),
    ])),
    new OA\Property(property: 'regionalDashboard', type: 'array', items: new OA\Items(type: 'object', properties: [
        new OA\Property(property: 'id', type: 'integer'),
        new OA\Property(property: 'name', type: 'string'),
        new OA\Property(property: 'total_grievances', type: 'integer'),
        new OA\Property(property: 'resolved_grievances', type: 'integer'),
        new OA\Property(property: 'pending_grievances', type: 'integer'),
        new OA\Property(property: 'resolution_rate', type: 'number', format: 'float'),
    ])),
    new OA\Property(property: 'projectDashboard', type: 'array', items: new OA\Items(type: 'object', properties: [
        new OA\Property(property: 'id', type: 'integer'),
        new OA\Property(property: 'title', type: 'string'),
        new OA\Property(property: 'code', type: 'string'),
        new OA\Property(property: 'district', type: 'string'),
        new OA\Property(property: 'type', type: 'string'),
        new OA\Property(property: 'status', type: 'string'),
        new OA\Property(property: 'total_grievances', type: 'integer'),
        new OA\Property(property: 'resolved_grievances', type: 'integer'),
        new OA\Property(property: 'resolution_rate', type: 'number', format: 'float'),
        new OA\Property(property: 'total_distance_km', type: 'number', nullable: true),
    ])),
])]

#[OA\Schema(schema: 'MobileChartSummaryResponse', type: 'object', properties: [
    new OA\Property(property: 'data', ref: '#/components/schemas/MobileChartSummary'),
])]

#[OA\Schema(schema: 'MobileProjectListResponse', type: 'object', properties: [
    new OA\Property(property: 'data', type: 'array', items: new OA\Items(ref: '#/components/schemas/MobileProject')),
    new OA\Property(property: 'meta', type: 'object', properties: [
        new OA\Property(property: 'current_page', type: 'integer'),
        new OA\Property(property: 'last_page', type: 'integer'),
        new OA\Property(property: 'per_page', type: 'integer'),
        new OA\Property(property: 'total', type: 'integer'),
    ]),
])]

#[OA\Schema(schema: 'MobileLodgeJsonRequest', type: 'object', required: ['category_id', 'district_id', 'is_previously_lodged', 'informal_resolution_attempted', 'lodged_with_other_agency', 'description', 'is_anonymous', 'complainant_acknowledged', 'complainant_signature_date'], properties: [
    new OA\Property(property: 'category_id', type: 'integer'),
    new OA\Property(property: 'district_id', type: 'integer'),
    new OA\Property(property: 'division_id', type: 'integer', nullable: true, description: 'Resolved from the district when omitted.'),
    new OA\Property(property: 'project_id', type: 'integer', nullable: true),
    new OA\Property(property: 'source_grievance_reference', type: 'string', nullable: true),
    new OA\Property(property: 'is_previously_lodged', type: 'boolean'),
    new OA\Property(property: 'is_previously_finalized', type: 'boolean', nullable: true),
    new OA\Property(property: 'informal_resolution_attempted', type: 'boolean'),
    new OA\Property(property: 'informal_resolution_details', type: 'string', nullable: true),
    new OA\Property(property: 'previous_grievance_details', type: 'string', nullable: true),
    new OA\Property(property: 'lodged_with_other_agency', type: 'boolean'),
    new OA\Property(property: 'other_agency_name', type: 'string', nullable: true),
    new OA\Property(property: 'description', type: 'string', minLength: 20, maxLength: 500),
    new OA\Property(property: 'location_description', type: 'string', nullable: true, maxLength: 50),
    new OA\Property(property: 'incident_date', type: 'string', format: 'date', nullable: true),
    new OA\Property(property: 'people_involved', type: 'string', nullable: true),
    new OA\Property(property: 'requested_resolution', type: 'string', nullable: true),
    new OA\Property(property: 'latitude', type: 'number', format: 'float', nullable: true),
    new OA\Property(property: 'longitude', type: 'number', format: 'float', nullable: true),
    new OA\Property(property: 'location_accuracy_meters', type: 'integer', nullable: true),
    new OA\Property(property: 'preferred_language', type: 'string', enum: ['en', 'st'], nullable: true),
    new OA\Property(property: 'is_anonymous', type: 'boolean'),
    new OA\Property(property: 'complainant_acknowledged', type: 'boolean', description: 'Must be true.'),
    new OA\Property(property: 'complainant_signature_name', type: 'string', nullable: true),
    new OA\Property(property: 'complainant_signature_date', type: 'string', format: 'date'),
    new OA\Property(property: 'contact_name', type: 'string', nullable: true),
    new OA\Property(property: 'contact_phone', type: 'string', nullable: true, description: 'Lesotho number format: +266 12345678.'),
    new OA\Property(property: 'contact_email', type: 'string', format: 'email', nullable: true),
    new OA\Property(property: 'complainant_title', type: 'string', enum: ['Mr', 'Mrs', 'Ms', 'Miss', 'Other'], nullable: true),
    new OA\Property(property: 'complainant_first_name', type: 'string', nullable: true),
    new OA\Property(property: 'complainant_surname', type: 'string', nullable: true),
    new OA\Property(property: 'complainant_address', type: 'string', nullable: true),
    new OA\Property(property: 'complainant_postcode', type: 'string', nullable: true),
    new OA\Property(property: 'complainant_mobile_phone', type: 'string', nullable: true, description: 'Lesotho number format: +266 12345678.'),
    new OA\Property(property: 'preferred_contact_method', type: 'string', enum: ['mobile', 'phone', 'letter', 'email'], nullable: true),
    new OA\Property(property: 'captcha_token', type: 'string', nullable: true, description: 'Cloudflare Turnstile token when that provider is selected.'),
    new OA\Property(property: 'captcha_challenge_id', type: 'string', nullable: true, description: 'Local challenge ID from GET /mobile/captcha.'),
    new OA\Property(property: 'captcha_answer', type: 'string', nullable: true, description: 'Answer to the local challenge from GET /mobile/captcha.'),
    new OA\Property(property: 'metadata', type: 'object', nullable: true, additionalProperties: true),
])]

#[OA\Schema(schema: 'MobileLodgeMultipartRequest', type: 'object', required: ['category_id', 'district_id', 'is_previously_lodged', 'informal_resolution_attempted', 'lodged_with_other_agency', 'description', 'is_anonymous', 'complainant_acknowledged', 'complainant_signature_date'], properties: [
    new OA\Property(property: 'category_id', type: 'integer'),
    new OA\Property(property: 'district_id', type: 'integer'),
    new OA\Property(property: 'division_id', type: 'integer', nullable: true),
    new OA\Property(property: 'project_id', type: 'integer', nullable: true),
    new OA\Property(property: 'source_grievance_reference', type: 'string', nullable: true),
    new OA\Property(property: 'is_previously_lodged', type: 'boolean'),
    new OA\Property(property: 'is_previously_finalized', type: 'boolean', nullable: true),
    new OA\Property(property: 'informal_resolution_attempted', type: 'boolean'),
    new OA\Property(property: 'informal_resolution_details', type: 'string', nullable: true),
    new OA\Property(property: 'previous_grievance_details', type: 'string', nullable: true),
    new OA\Property(property: 'lodged_with_other_agency', type: 'boolean'),
    new OA\Property(property: 'other_agency_name', type: 'string', nullable: true),
    new OA\Property(property: 'description', type: 'string', minLength: 20, maxLength: 500),
    new OA\Property(property: 'location_description', type: 'string', nullable: true, maxLength: 50),
    new OA\Property(property: 'incident_date', type: 'string', format: 'date', nullable: true),
    new OA\Property(property: 'people_involved', type: 'string', nullable: true),
    new OA\Property(property: 'requested_resolution', type: 'string', nullable: true),
    new OA\Property(property: 'latitude', type: 'number', nullable: true),
    new OA\Property(property: 'longitude', type: 'number', nullable: true),
    new OA\Property(property: 'location_accuracy_meters', type: 'integer', nullable: true),
    new OA\Property(property: 'preferred_language', type: 'string', enum: ['en', 'st'], nullable: true),
    new OA\Property(property: 'is_anonymous', type: 'boolean'),
    new OA\Property(property: 'complainant_acknowledged', type: 'boolean'),
    new OA\Property(property: 'complainant_signature_name', type: 'string', nullable: true),
    new OA\Property(property: 'complainant_signature_date', type: 'string', format: 'date'),
    new OA\Property(property: 'contact_name', type: 'string', nullable: true),
    new OA\Property(property: 'contact_phone', type: 'string', nullable: true),
    new OA\Property(property: 'contact_email', type: 'string', format: 'email', nullable: true),
    new OA\Property(property: 'complainant_title', type: 'string', nullable: true),
    new OA\Property(property: 'complainant_first_name', type: 'string', nullable: true),
    new OA\Property(property: 'complainant_surname', type: 'string', nullable: true),
    new OA\Property(property: 'complainant_address', type: 'string', nullable: true),
    new OA\Property(property: 'complainant_postcode', type: 'string', nullable: true),
    new OA\Property(property: 'complainant_mobile_phone', type: 'string', nullable: true),
    new OA\Property(property: 'preferred_contact_method', type: 'string', nullable: true),
    new OA\Property(property: 'captcha_token', type: 'string', nullable: true),
    new OA\Property(property: 'captcha_challenge_id', type: 'string', nullable: true),
    new OA\Property(property: 'captcha_answer', type: 'string', nullable: true),
    new OA\Property(property: 'metadata', type: 'object', nullable: true, additionalProperties: true),
    new OA\Property(property: 'attachments[]', type: 'array', maxItems: 5, items: new OA\Items(type: 'string', format: 'binary')),
])]

#[OA\Schema(schema: 'MobileLodgeResponse', type: 'object', properties: [
    new OA\Property(property: 'data', type: 'object', properties: [
        new OA\Property(property: 'tracking_number', type: 'string'),
        new OA\Property(property: 'reference_number', type: 'string', nullable: true),
        new OA\Property(property: 'status', type: 'string'),
        new OA\Property(property: 'sla_due_at', type: 'string', format: 'date-time', nullable: true),
        new OA\Property(property: 'tracking_endpoint', type: 'string', format: 'uri'),
    ]),
])]

#[OA\Schema(schema: 'MobileTrackRequest', type: 'object', required: ['ref'], properties: [
    new OA\Property(property: 'ref', type: 'string', description: 'Tracking number or formal reference number.'),
    new OA\Property(property: 'contact', type: 'string', nullable: true, description: 'Required for named grievances; use the phone or email supplied when lodging.'),
])]

#[OA\Schema(schema: 'MobileTrackingResponse', type: 'object', properties: [
    new OA\Property(property: 'data', type: 'object', properties: [
        new OA\Property(property: 'tracking_number', type: 'string'),
        new OA\Property(property: 'reference_number', type: 'string', nullable: true),
        new OA\Property(property: 'status', type: 'string'),
        new OA\Property(property: 'current_stage', type: 'string'),
        new OA\Property(property: 'priority', type: 'string'),
        new OA\Property(property: 'category_name', type: 'string', nullable: true),
        new OA\Property(property: 'division_name', type: 'string', nullable: true),
        new OA\Property(property: 'section_name', type: 'string', nullable: true),
        new OA\Property(property: 'description', type: 'string'),
        new OA\Property(property: 'location_description', type: 'string', nullable: true),
        new OA\Property(property: 'sla_due_at', type: 'string', format: 'date-time', nullable: true),
        new OA\Property(property: 'history', type: 'array', items: new OA\Items(type: 'object')),
        new OA\Property(property: 'timeline', type: 'array', items: new OA\Items(type: 'object', properties: [
            new OA\Property(property: 'id', type: 'string'),
            new OA\Property(property: 'kind', type: 'string'),
            new OA\Property(property: 'status', type: 'string', nullable: true),
            new OA\Property(property: 'stage', type: 'string'),
            new OA\Property(property: 'actor_role', type: 'string', nullable: true),
            new OA\Property(property: 'note', type: 'string', nullable: true),
            new OA\Property(property: 'changed_at', type: 'string', format: 'date-time'),
        ])),
        new OA\Property(property: 'messages', type: 'array', items: new OA\Items(type: 'object')),
        new OA\Property(property: 'attachments', type: 'array', items: new OA\Items(type: 'object')),
    ]),
])]
final class MobileApiSchemas {}
