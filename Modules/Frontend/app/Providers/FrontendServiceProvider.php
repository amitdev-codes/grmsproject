<?php

namespace Modules\Frontend\Providers;

use Illuminate\Console\Scheduling\Schedule;
use Modules\Frontend\Services\DuplicateJudge;
use Modules\Frontend\Services\GeminiDuplicateJudge;
use Nwidart\Modules\Support\ModuleServiceProvider;

class FrontendServiceProvider extends ModuleServiceProvider
{
    /**
     * The name of the module.
     */
    protected string $name = 'Frontend';

    /**
     * The lowercase version of the module name.
     */
    protected string $nameLower = 'frontend';

    /**
     * Command classes to register.
     *
     * @var string[]
     */
    // protected array $commands = [];

    /**
     * Provider classes to register.
     *
     * @var string[]
     */
    protected array $providers = [
        EventServiceProvider::class,
        RouteServiceProvider::class,
    ];

    public function register(): void
    {
        parent::register();

        $this->app->bind(DuplicateJudge::class, GeminiDuplicateJudge::class);
    }

    /**
     * Define module schedules.
     *
     * @param  $schedule
     */
    // protected function configureSchedules(Schedule $schedule): void
    // {
    //     $schedule->command('inspire')->hourly();
    // }
}
