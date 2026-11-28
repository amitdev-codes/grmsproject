<?php

return [
    'duplicate_check' => [
        'enabled' => env('GRIEVANCE_DUPLICATE_CHECK', true),
        'window_days' => 30,   // only compare against grievances filed in the last N days
        'radius_meters' => 300,  // "same place" when both have coordinates
        'date_tolerance' => 7,    // days between incident dates to count as "same time"
        'max_candidates' => 8,    // how many DB rows are ever shown to the AI
        'cache_minutes' => 5,    // check-similar then submit reuse one result

        'ai' => [
            'enabled' => env('GRIEVANCE_DUPLICATE_AI', true),
            'min_confidence' => 0.7,
        ],
    ],
];
