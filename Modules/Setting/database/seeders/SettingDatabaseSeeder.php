<?php

namespace Modules\Setting\Database\Seeders;

use Illuminate\Database\Seeder;

class SettingDatabaseSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $this->call([
            FaqSeeder::class,
            ApplicationSettingSeeder::class,
            EmailSettingSeeder::class,
            SmsSettingSeeder::class,
            GrievanceIntakeSecuritySettingSeeder::class,
            AuthenticationSecuritySettingSeeder::class,
            ApplicationTranslationSeeder::class,
        ]);
    }
}
