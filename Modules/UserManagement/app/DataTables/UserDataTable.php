<?php

namespace Modules\UserManagement\DataTables;

use App\DataTables\BaseDataTable;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;

class UserDataTable extends BaseDataTable
{
    protected string $model = User::class;

    protected array $searchableColumns = ['first_name', 'middle_name', 'last_name', 'username', 'email'];

    protected array $filterableColumns = ['status', 'email', 'role', 'district_id', 'office_id'];

    protected array $textFilterColumns = ['email'];

    protected array $sortableColumns = ['id', 'first_name', 'last_name', 'username', 'email', 'status', 'created_at'];

    protected array $exportColumns = [
        'full_name' => 'Full Name',
        'username' => 'Username',
        'email' => 'Email',
        'role_names' => 'Role',
        'district.name' => 'District',
        'office.name' => 'Office',
        'project.title' => 'Project',
        'status' => 'Status',
        'created_at' => 'Created At',
    ];

    protected string $defaultSort = 'created_at';

    protected string $defaultSortDirection = 'desc';

    protected array $with = ['roles', 'media', 'district', 'division', 'section', 'project', 'office'];

    protected function applySort(Builder $query, Request $request): void
    {
        if ($request->string('sort')->toString() === 'full_name') {
            $direction = strtolower($request->string('direction', 'asc')->toString());
            $direction = in_array($direction, ['asc', 'desc'], true) ? $direction : 'asc';
            $query->orderBy('first_name', $direction)->orderBy('middle_name', $direction)->orderBy('last_name', $direction);

            return;
        }

        parent::applySort($query, $request);
    }

    /** "role" and "status" aren't plain whereIn-able columns, so handle them explicitly. */
    protected function applyFilter(Builder $query, string $column, mixed $value): void
    {
        if ($column === 'role') {
            $roles = is_array($value) ? $value : [$value];
            $query->whereHas('roles', fn (Builder $q) => $q->whereIn('name', $roles));

            return;
        }

        if ($column === 'status') {
            $values = is_array($value) ? $value : [$value];
            $query->whereIn($column, array_map(fn ($v) => filter_var($v, FILTER_VALIDATE_BOOLEAN), $values));

            return;
        }

        parent::applyFilter($query, $column, $value);
    }
}
