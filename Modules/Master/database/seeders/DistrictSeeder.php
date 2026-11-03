<?php

namespace Modules\Master\Database\Seeders;

use Illuminate\Database\Seeder;
use Modules\Master\Models\District;
use Modules\Master\Models\Division;

class DistrictSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $districts = [
            ['code' => 'BE', 'name' => 'Berea', 'name_st' => 'Setereke sa Berea', 'division' => 'NR'],
            ['code' => 'BB', 'name' => 'Butha-Buthe', 'name_st' => 'Setereke sa Butha-Buthe', 'division' => 'NR'],
            ['code' => 'LE', 'name' => 'Leribe', 'name_st' => 'Setereke sa Leribe', 'division' => 'NR'],
            ['code' => 'MF', 'name' => 'Mafeteng', 'name_st' => 'Setereke sa Mafeteng', 'division' => 'SR'],
            ['code' => 'MS', 'name' => 'Maseru', 'name_st' => 'Setereke sa Maseru', 'division' => 'CR'],
            ['code' => 'MH', 'name' => "Mohale's Hoek", 'name_st' => "Setereke sa Mohale's Hoek", 'division' => 'SR'],
            ['code' => 'MK', 'name' => 'Mokhotlong', 'name_st' => 'Setereke sa Mokhotlong', 'division' => 'SR'],
            ['code' => 'QN', 'name' => "Qacha's Nek", 'name_st' => "Setereke sa Qacha's Nek", 'division' => 'SR'],
            ['code' => 'QT', 'name' => 'Quthing', 'name_st' => 'Setereke sa Quthing', 'division' => 'SR'],
            ['code' => 'TT', 'name' => 'Thaba-Tseka', 'name_st' => 'Setereke sa Thaba-Tseka', 'division' => 'SR'],
        ];

        foreach ($districts as $district) {
            $divisionId = Division::where('code', $district['division'])->value('id');
            unset($district['division']);

            District::updateOrCreate(
                ['code' => $district['code']],
                [...$district, 'division_id' => $divisionId]
            );
        }
    }
}
