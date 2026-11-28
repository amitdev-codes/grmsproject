<?php

namespace Modules\Master\Database\Seeders;

use Illuminate\Database\Seeder;
use Modules\Master\Models\ProjectType;

class ProjectTypeSeeder extends Seeder
{
    public function run(): void
    {
        $types = [
            ['code' => 'CONSTRUCTION', 'name' => 'Construction Project', 'name_st' => 'Morero oa Kaho', 'category' => 'category1'],
            ['code' => 'REHABILITATION', 'name' => 'Rehabilitation Project', 'name_st' => 'Morero oa Tokiso', 'category' => 'category1'],
            ['code' => 'REGRAVELLING', 'name' => 'Regravelling Project', 'name_st' => 'Morero oa ho Kenya Lehlohlojane', 'category' => 'category2'],
            ['code' => 'ROUTINE_MAINT', 'name' => 'Routine Maintenance Project', 'name_st' => 'Morero oa Tlhokomelo ea Kamehla', 'category' => 'category2'],
            ['code' => 'BRIDGE_CONSTR', 'name' => 'Bridge Construction Project', 'name_st' => 'Morero oa Kaho ea Borokho', 'category' => 'category3'],
            ['code' => 'BRIDGE_MAINT', 'name' => 'Bridge Maintenance Project', 'name_st' => 'Morero oa Tlhokomelo ea Borokho', 'category' => 'category4'],
            ['code' => 'FOOTBRIDGE_CON', 'name' => 'Footbridge Construction Project', 'name_st' => 'Morero oa Kaho ea Borokho ba Maoto', 'category' => 'category3'],
            ['code' => 'FOOTBRIDGE_MNT', 'name' => 'Footbridge Maintenance Project', 'name_st' => 'Morero oa Tlhokomelo ea Borokho ba Maoto', 'category' => 'category4'],
            ['code' => 'ROAD_MARKING', 'name' => 'Road Marking Project', 'name_st' => 'Morero oa Matšoao a Tseleng', 'category' => 'category2'],
        ];

        $routing = [
            'category1' => [['CONTRACTOR_CLO', 'ENVIRONMENTAL_CONTROL_OFFICER'], 'CONSULTANT'],
            'category2' => [['CONTRACTOR_CLO'], 'CONSULTANT'],
            'category3' => [['PROJECT_SUPERVISOR'], 'RD_OFFICE'],
            'category4' => [['REGIONAL_MANAGER'], 'RD_OFFICE'],
        ];

        foreach ($types as $sortOrder => $type) {
            [$assignedRoles, $office] = $routing[$type['category']];
            ProjectType::updateOrCreate(
                ['code' => $type['code']],
                [
                    ...$type,
                    'assigned_role' => $assignedRoles,
                    'office' => $office,
                    'sort_order' => $sortOrder,
                    'is_active' => true,
                ]
            );
        }
    }
}
