<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;

uses(RefreshDatabase::class);

it('stores user names in separate columns and exposes a combined full name', function () {
    $user = User::factory()->create([
        'first_name' => 'Nala',
        'middle_name' => 'Mpho',
        'last_name' => 'Mokhethi',
    ]);

    $user->refresh();

    expect(Schema::hasColumn('users', 'name'))->toBeFalse()
        ->and($user->first_name)->toBe('Nala')
        ->and($user->middle_name)->toBe('Mpho')
        ->and($user->last_name)->toBe('Mokhethi')
        ->and($user->full_name)->toBe('Nala Mpho Mokhethi')
        ->and($user->name)->toBe('Nala Mpho Mokhethi');
});

it('maps legacy full-name assignments to the name-part columns', function () {
    $user = User::factory()->create(['name' => 'Palesa Thato Mokoena']);
    $user->refresh();

    expect($user->first_name)->toBe('Palesa')
        ->and($user->middle_name)->toBe('Thato')
        ->and($user->last_name)->toBe('Mokoena')
        ->and($user->full_name)->toBe('Palesa Thato Mokoena');
});
