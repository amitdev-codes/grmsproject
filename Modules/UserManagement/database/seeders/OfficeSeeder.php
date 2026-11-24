<?php

namespace Modules\UserManagement\Database\Seeders;

use Illuminate\Database\Seeder;
use Modules\UserManagement\Models\Office;

class OfficeSeeder extends Seeder
{
    public function run(): void
    {
        foreach ([
            ['name' => 'RD Office', 'code' => 'RD_OFFICE'],
            ['name' => 'Consultant', 'code' => 'CONSULTANT'],
            ['name' => 'Others', 'code' => 'OTHERS'],
        ] as $office) {
            Office::query()->updateOrCreate(['code' => $office['code']], ['name' => $office['name']]);
        }
    }
}
