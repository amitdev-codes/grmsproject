<?php

namespace Modules\Grievance\Datatable;

use App\DataTables\BaseDataTable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;
use Modules\Grievance\Models\GrievanceStatusHistory;

class GrievanceStatusHistoryDataTable extends BaseDataTable
{
    protected string $model = GrievanceStatusHistory::class;

    protected array $searchableColumns = [
        'reason',
    ];

    protected array $filterableColumns = [
        'grievance_id', 'from_status', 'to_status', 'actor_id',
    ];

    protected array $textFilterColumns = [];

    protected array $sortableColumns = [
        'id', 'created_at', 'to_status',
    ];

    protected array $exportColumns = [
        'grievance.reference_no' => 'Grievance',
        'from_status' => 'From Status',
        'to_status' => 'To Status',
        'changedBy.name' => 'Changed By',
        'reason' => 'Note',
        'created_at' => 'Recorded At',
    ];

    protected string $defaultSort = 'created_at';
    protected string $defaultSortDirection = 'desc';

    protected array $with = [
        'grievance',
        'changedBy',
        'grievance.statusHistories',
        'grievance.statusHistories.changedBy',
    ];

    public function query(): Builder
    {
        return parent::query()
            ->with([
                'grievance.statusHistories' => fn (HasMany $query) => $query
                    ->orderBy('created_at')
                    ->orderBy('id'),
            ])
            ->whereRaw(
                'grievance_status_histories.id = (
                SELECT latest_history.id
                FROM grievance_status_histories AS latest_history
                WHERE latest_history.grievance_id = grievance_status_histories.grievance_id
                    AND latest_history.deleted_at IS NULL
                ORDER BY latest_history.created_at DESC, latest_history.id DESC
                LIMIT 1
            )',
            );
    }

    protected function applySearch(Builder $query, ?string $search): void
    {
        if (blank($search)) {
            return;
        }

        $term = '%'.Str::lower($search).'%';

        $query->where(function (Builder $query) use ($term): void {
            $query->whereHas('grievance', fn (Builder $grievance) => $this->whereLike(
                $grievance,
                'reference_no',
                $term,
            ));

            $this->whereLike($query, 'reason', $term);
        });
    }

    protected function applyFilter(Builder $query, string $column, mixed $value): void
    {
        $intColumns = ['grievance_id', 'actor_id'];

        if (in_array($column, $intColumns, true)) {
            $values = is_array($value) ? $value : [$value];
            $query->whereIn($column, array_map('intval', $values));
            return;
        }

        if (in_array($column, ['from_status', 'to_status'], true)) {
            $values = is_array($value) ? $value : [$value];
            $query->whereIn($column, $values);
            return;
        }

        parent::applyFilter($query, $column, $value);
    }
}
