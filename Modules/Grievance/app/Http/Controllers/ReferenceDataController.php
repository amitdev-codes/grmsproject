<?php

namespace Modules\Grievance\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Modules\Grievance\Http\Resources\DistrictResource;
use Modules\Grievance\Http\Resources\DivisionResource;
use Modules\Grievance\Http\Resources\GrievanceCategoryResource;
use Modules\Grievance\Models\GrievanceCategory;
use Modules\Master\Models\District;
use Modules\Master\Models\Division;
use OpenApi\Attributes as OA;

class ReferenceDataController extends Controller
{
    #[OA\Get(
        path: '/grievance-categories',
        summary: 'List active grievance categories for public lodging',
        tags: ['Mobile App'],
        responses: [new OA\Response(response: 200, description: 'Active categories.', content: new OA\JsonContent(ref: '#/components/schemas/ReferenceListResponse'))],
    )]
    public function categories(): AnonymousResourceCollection
    {
        return GrievanceCategoryResource::collection(GrievanceCategory::active()->get());
    }

    #[OA\Get(
        path: '/districts',
        summary: 'List districts and their divisions',
        tags: ['Mobile App'],
        responses: [new OA\Response(response: 200, description: 'Districts.', content: new OA\JsonContent(ref: '#/components/schemas/ReferenceListResponse'))],
    )]
    public function districts(): AnonymousResourceCollection
    {
        return DistrictResource::collection(District::with('division')->orderBy('name')->get());
    }

    #[OA\Get(
        path: '/divisions',
        summary: 'List divisions and their districts',
        tags: ['Mobile App'],
        responses: [new OA\Response(response: 200, description: 'Divisions.', content: new OA\JsonContent(ref: '#/components/schemas/ReferenceListResponse'))],
    )]
    public function divisions(): AnonymousResourceCollection
    {
        return DivisionResource::collection(Division::with('districts:id,name,division_id')->orderBy('name')->get());
    }
}
