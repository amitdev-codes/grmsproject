<?php

use Modules\Grievance\DataTransferObjects\GrievanceIntakeData;

it('maps public Appendix 3 answers and complainant details into intake data', function () {
    $data = GrievanceIntakeData::fromPublicWebRequest([
        'description' => 'The road access was blocked during maintenance.',
        'is_anonymous' => false,
        'complainant_title' => 'Ms',
        'complainant_first_name' => 'Ama',
        'complainant_surname' => 'Example',
        'complainant_address' => 'Main Road',
        'complainant_postcode' => '100',
        'complainant_mobile_phone' => '+266 5900 1234',
        'preferred_contact_method' => 'mobile',
        'informal_resolution_attempted' => '1',
        'informal_resolution_details' => 'Spoke with the site manager yesterday.',
        'is_previously_lodged' => '1',
        'previous_grievance_details' => 'Lodged at the district office in May.',
        'lodged_with_other_agency' => '0',
        'incident_date' => '2026-10-30',
        'people_involved' => 'Road crew supervisor',
        'requested_resolution' => 'Restore access to the road.',
    ], []);

    expect($data->complainantTitle)->toBe('Ms')
        ->and($data->complainantFirstName)->toBe('Ama')
        ->and($data->complainantSurname)->toBe('Example')
        ->and($data->complainantAddress)->toBe('Main Road')
        ->and($data->complainantPostcode)->toBe('100')
        ->and($data->complainantMobilePhone)->toBe('+266 5900 1234')
        ->and($data->preferredContactMethod)->toBe('mobile')
        ->and($data->contactPhone)->toBe('+266 5900 1234')
        ->and($data->informalResolutionAttempted)->toBeTrue()
        ->and($data->informalResolutionDetails)->toBe('Spoke with the site manager yesterday.')
        ->and($data->isPreviouslyLodged)->toBeTrue()
        ->and($data->previousGrievanceDetails)->toBe('Lodged at the district office in May.')
        ->and($data->lodgedWithOtherAgency)->toBeFalse()
        ->and($data->incidentDate)->toBe('2026-10-30')
        ->and($data->peopleInvolved)->toBe('Road crew supervisor')
        ->and($data->requestedResolution)->toBe('Restore access to the road.');
});

it('does not retain personal details for anonymous public submissions', function () {
    $data = GrievanceIntakeData::fromPublicWebRequest([
        'description' => 'The road access was blocked during maintenance.',
        'is_anonymous' => true,
        'contact_name' => 'Ama Example',
        'contact_phone' => '+266 5900 1234',
        'contact_email' => 'ama@example.test',
        'complainant_title' => 'Ms',
        'complainant_first_name' => 'Ama',
        'complainant_surname' => 'Example',
        'complainant_address' => 'Main Road',
        'complainant_postcode' => '100',
        'complainant_mobile_phone' => '+266 5900 1234',
        'preferred_contact_method' => 'mobile',
        'informal_resolution_attempted' => '0',
        'is_previously_lodged' => '0',
        'lodged_with_other_agency' => '0',
    ], []);

    expect($data->isAnonymous)->toBeTrue()
        ->and($data->contactName)->toBeNull()
        ->and($data->contactPhone)->toBeNull()
        ->and($data->contactEmail)->toBeNull()
        ->and($data->complainantTitle)->toBeNull()
        ->and($data->complainantFirstName)->toBeNull()
        ->and($data->complainantSurname)->toBeNull()
        ->and($data->complainantAddress)->toBeNull()
        ->and($data->complainantPostcode)->toBeNull()
        ->and($data->complainantMobilePhone)->toBeNull()
        ->and($data->preferredContactMethod)->toBeNull();
});
