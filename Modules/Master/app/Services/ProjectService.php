<?php

namespace Modules\Master\Services;

use Illuminate\Http\Request;
use Modules\Master\DataTable\ProjectDataTable;
use Modules\Master\Models\District;
use Modules\Master\Models\Project;
use Modules\Master\Models\ProjectType;
use Modules\Master\Repository\ProjectRepository;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class ProjectService
{
    public function __construct(
        protected ProjectRepository $repository,
        protected ProjectDataTable $dataTable
    ) {}

    public function table(Request $request): array
    {
        return $this->dataTable->toArray($request);
    }

    public function forCreate(): array
    {
        return [
            'project' => null,
            'projectTypes' => ProjectType::orderBy('sort_order')->get(['id', 'name']),
            'districts' => District::orderBy('name')->get(['id', 'name']),
        ];
    }

    public function forEdit(Project $project): array
    {
        return [
            'project' => $project,
            'projectTypes' => ProjectType::orderBy('sort_order')->get(['id', 'name']),
            'districts' => District::orderBy('name')->get(['id', 'name']),
        ];
    }

    public function store(array $data): Project
    {
        return $this->repository->create($this->mapDistrictDivision($data));
    }

    public function update(Project $project, array $data): Project
    {
        $this->repository->update($project, $this->mapDistrictDivision($data));

        return $project->refresh();
    }

    public function destroy(Project $project): bool
    {
        return $this->repository->delete($project);
    }

    public function bulkDestroy(array $ids): int
    {
        return $this->repository->bulkDelete($ids);
    }

    public function export(Request $request): BinaryFileResponse
    {
        return $this->repository->export(
            $this->dataTable->exportColumns(),
            $this->dataTable->exportQuery($request),
            'project-'.now()->format('Y-m-d_His').'.xlsx',
        );
    }

    private function mapDistrictDivision(array $data): array
    {
        $data['division_id'] = isset($data['district_id'])
            ? District::whereKey($data['district_id'])->value('division_id')
            : null;

        return $data;
    }
}
