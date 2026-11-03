<?php

namespace Modules\Master\Database\Seeders;

use Illuminate\Database\Seeder;
use Modules\Master\Models\District;
use Modules\Master\Models\Project;
use Modules\Master\Models\ProjectType;

class ProjectSeeder extends Seeder
{
    public function run(): void
    {
        $projects = [
            [
                'code' => 'RD-BE-001',
                'title' => 'Berea North-South Road Rehabilitation',
                'project_contract_refrence_no' => 'RD/2026/BE/001',
                'total_distance_km' => 18.50,
                'project_location' => 'Berea District',
                'district' => 'BE',
                'type' => 'REHABILITATION',
            ],
            [
                'code' => 'RD-BB-001',
                'title' => 'Butha-Buthe Access Road Upgrade',
                'project_contract_refrence_no' => 'RD/2026/BB/001',
                'total_distance_km' => 24.00,
                'project_location' => 'Butha-Buthe District',
                'district' => 'BB',
                'type' => 'CONSTRUCTION',
            ],
            [
                'code' => 'RD-LE-001',
                'title' => 'Leribe District Road Maintenance',
                'project_contract_refrence_no' => 'RD/2026/LE/001',
                'total_distance_km' => 31.25,
                'project_location' => 'Leribe District',
                'district' => 'LE',
                'type' => 'ROUTINE_MAINT',
            ],
            [
                'code' => 'RD-MS-001',
                'title' => 'Maseru Urban Road Improvement',
                'project_contract_refrence_no' => 'RD/2026/MS/001',
                'total_distance_km' => 12.75,
                'project_location' => 'Maseru District',
                'district' => 'MS',
                'type' => 'REHABILITATION',
            ],
            [
                'code' => 'RD-MF-001',
                'title' => 'Mafeteng Connector Road Rehabilitation',
                'project_contract_refrence_no' => 'RD/2026/MF/001',
                'total_distance_km' => 27.00,
                'project_location' => 'Mafeteng District',
                'district' => 'MF',
                'type' => 'REHABILITATION',
            ],
        ];

        foreach ($projects as $data) {
            $district = District::where('code', $data['district'])->firstOrFail();
            $typeId = ProjectType::where('code', $data['type'])->value('id');
            unset($data['district'], $data['type']);

            Project::updateOrCreate(
                ['code' => $data['code']],
                [
                    ...$data,
                    'district_id' => $district->id,
                    'division_id' => $district->division_id,
                    'project_type_id' => $typeId,
                    'status' => 'current',
                ]
            );
        }
    }
}
