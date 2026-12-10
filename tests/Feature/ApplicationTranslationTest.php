<?php

use App\Http\Middleware\HandleInertiaRequests;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Modules\Setting\Database\Seeders\ApplicationTranslationSeeder;
use Modules\Setting\Models\ApplicationTranslation;
use Modules\Setting\Services\ApplicationTranslationService;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->withoutMiddleware(HandleInertiaRequests::class);
    $role = Role::firstOrCreate(
        ['name' => 'Super Admin', 'guard_name' => 'web'],
        ['code' => 'SUPER_ADMIN', 'status' => true],
    );
    $this->actingAs(User::factory()->create()->assignRole($role));
});

it('allows admins to manage the English and Sesotho translation grid', function () {
    $this->post(route('settings.translations.store'), [
        'translation_key' => 'menu.sample',
        'english_text' => 'Sample menu',
        'sesotho_text' => 'Mohlala',
    ])->assertRedirect(route('settings.translations.index'));

    $translation = ApplicationTranslation::query()->where('translation_key', 'menu.sample')->firstOrFail();
    expect(app(ApplicationTranslationService::class)->all()['menu.sample'])->toBe([
        'en' => 'Sample menu',
        'st' => 'Mohlala',
    ]);

    $this->put(route('settings.translations.update', $translation), [
        'translation_key' => 'menu.sample',
        'english_text' => 'Updated sample',
        'sesotho_text' => 'E ntlafalitsoe',
    ])->assertRedirect(route('settings.translations.index'));

    expect(app(ApplicationTranslationService::class)->all()['menu.sample']['st'])->toBe('E ntlafalitsoe');
});

it('filters the translation list by untranslated strings', function () {
    ApplicationTranslation::query()->create([
        'translation_key' => 'menu.untranslated',
        'english_text' => 'Needs translation',
        'sesotho_text' => null,
    ]);
    ApplicationTranslation::query()->create([
        'translation_key' => 'menu.translated',
        'english_text' => 'Already translated',
        'sesotho_text' => 'E fetoletsoe',
    ]);

    $this->get(route('settings.translations.index', ['filters' => ['sesotho_status' => ['missing']]]), ['X-Inertia' => 'true'])
        ->assertOk()
        ->assertJsonPath('props.meta.total', 1)
        ->assertJsonPath('props.data.0.translation_key', 'menu.untranslated')
        ->assertJsonMissing(['translation_key' => 'menu.translated']);

    $this->get(route('settings.translations.index', ['filters' => ['sesotho_status' => ['translated']]]), ['X-Inertia' => 'true'])
        ->assertOk()
        ->assertJsonPath('props.meta.total', 1)
        ->assertJsonPath('props.data.0.translation_key', 'menu.translated');
});

it('seeds shared interface labels without overwriting client translations', function () {
    ApplicationTranslation::query()->create([
        'translation_key' => 'menu.export',
        'english_text' => 'Export',
        'sesotho_text' => 'Custom client wording',
    ]);
    ApplicationTranslation::query()->create([
        'translation_key' => 'menu.delete',
        'english_text' => 'Delete',
        'sesotho_text' => null,
    ]);

    app(ApplicationTranslationSeeder::class)->run();

    expect(ApplicationTranslation::query()
        ->where('translation_key', 'menu.export')
        ->value('sesotho_text'))->toBe('Custom client wording');
    expect(ApplicationTranslation::query()
        ->where('translation_key', 'menu.delete')
        ->value('sesotho_text'))->toBe('Hlakola');
    expect(ApplicationTranslation::query()
        ->where('translation_key', 'menu.email_settings')
        ->value('sesotho_text'))->toBe('Litlhophiso tsa Imeile');
    expect(ApplicationTranslation::query()
        ->where('translation_key', 'Lodge a grievance by voice')
        ->value('sesotho_text'))->toBe('Ngolisa tletlebo ka lentsoe');
    expect(ApplicationTranslation::query()
        ->where('translation_key', 'menu.report_annex')
        ->value('sesotho_text'))->toBe('Sehlomathiso');
    expect(ApplicationTranslation::query()
        ->where('translation_key', 'menu.reports')
        ->value('sesotho_text'))->toBe('Litlaleho');
    expect(ApplicationTranslation::query()
        ->where('translation_key', 'menu.report_summary')
        ->value('sesotho_text'))->toBe('Kakaretso');
    expect(ApplicationTranslation::query()
        ->where('translation_key', 'menu.report_detailed')
        ->value('sesotho_text'))->toBe('Tlaleho e qaqileng');
    expect(ApplicationTranslation::query()
        ->where('translation_key', 'menu.investigation_reports')
        ->value('sesotho_text'))->toBe('Litlaleho tsa lipatlisiso (A6)');
    expect(ApplicationTranslation::query()
        ->where('translation_key', 'menu.profile_settings')
        ->value('sesotho_text'))->toBe('Profaele');
    expect(ApplicationTranslation::query()
        ->where('translation_key', 'Current password')
        ->value('sesotho_text'))->toBe('Phasewete ea hona joale');
    expect(ApplicationTranslation::query()
        ->where('translation_key', 'New password (optional)')
        ->value('sesotho_text'))->toBe('Phasewete e ncha (ha e tlamehe)');
    expect(ApplicationTranslation::query()
        ->where('translation_key', 'Confirm new password')
        ->value('sesotho_text'))->toBe('Netefatsa phasewete e ncha');
    expect(ApplicationTranslation::query()
        ->where('translation_key', 'Settings')
        ->value('sesotho_text'))->toBe('Litlhophiso');
    expect(ApplicationTranslation::query()
        ->where('translation_key', 'Log out')
        ->value('sesotho_text'))->toBe('Tsoa');
    expect(ApplicationTranslation::query()
        ->where('translation_key', 'menu.rows_per_page')
        ->value('sesotho_text'))->toBe('Mela ka leqephe');
    expect(ApplicationTranslation::query()
        ->where('translation_key', 'menu.view_all')
        ->value('english_text'))->toBe('View all');
    expect(ApplicationTranslation::query()
        ->where('translation_key', 'menu.permissions')
        ->value('sesotho_text'))->toBe('Litumello');
    expect(ApplicationTranslation::query()
        ->where('translation_key', 'Grievance status')
        ->value('sesotho_text'))->toBe('Boemo ba tletlebo');
    expect(ApplicationTranslation::query()
        ->where('translation_key', 'Password expiry (days)')
        ->value('sesotho_text'))->toBe('Nako ea ho felloa ke phasewete (matsatsi)');
    expect(ApplicationTranslation::query()
        ->where('translation_key', 'menu.recent_grievances')
        ->value('sesotho_text'))->toBe('Litletlebo tsa morao-rao');
    expect(ApplicationTranslation::query()
        ->where('translation_key', 'Register Grievance')
        ->value('sesotho_text'))->toBe('Ngolisa Tletlebo');
    expect(ApplicationTranslation::query()
        ->where('translation_key', 'Voice grievance inbox')
        ->value('sesotho_text'))->toBe('Lenane la litletlebo tsa lentsoe');
    expect(ApplicationTranslation::query()
        ->where('translation_key', 'All districts')
        ->value('sesotho_text'))->toBe('Litereke tsohle');
    expect(ApplicationTranslation::query()
        ->where('translation_key', 'menu.report_annex')
        ->value('sesotho_text'))->toBe('Sehlomathiso');
    expect(ApplicationTranslation::query()
        ->where('translation_key', 'menu.new_grievance')
        ->value('sesotho_text'))->toBe('Tletlebo e Ncha');
    expect(ApplicationTranslation::query()
        ->where('translation_key', 'menu.voice_grievance')
        ->value('sesotho_text'))->toBe('Tletlebo ea Lentsoe');
});
