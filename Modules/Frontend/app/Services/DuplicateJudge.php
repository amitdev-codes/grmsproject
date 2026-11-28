<?php

namespace Modules\Frontend\Services;
use Illuminate\Support\Collection;
use Modules\Grievance\Models\Grievance;

interface DuplicateJudge
{
    /**
     * @param  array<string, mixed>  $input  the grievance being filed
     * @param  Collection<int, Grievance>  $candidates
     * @return Collection<int, Grievance> the candidates judged to be the same issue
     */
    public function judge(array $input, Collection $candidates): Collection;
}
