<?php

namespace Modules\Setting\Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;

class ApplicationTranslationSeeder extends Seeder
{
    public function run(): void
    {
        $english = $this->loadLocaleDictionary('en');
        $sesotho = $this->loadLocaleDictionary('st');
        $rows = [];

        foreach ($this->flatten($english) as $key => $text) {
            if (! is_string($text) || trim($text) === '' || strlen($key) > 191) {
                continue;
            }

            $sesothoText = data_get($sesotho, $key);
            $rows[] = [
                'translation_key' => $key,
                'english_text' => $text,
                'sesotho_text' => is_string($sesothoText) ? $sesothoText : null,
                'created_at' => now(),
                'updated_at' => now(),
            ];

            if (count($rows) >= 500) {
                DB::table('application_translations')->insertOrIgnore($rows);
                $rows = [];
            }
        }

        if ($rows !== []) {
            DB::table('application_translations')->insertOrIgnore($rows);
        }

        DB::table('application_translations')->insertOrIgnore([
            [
                'translation_key' => 'menu.language-translations',
                'english_text' => 'Language translations',
                'sesotho_text' => 'Phetolelo ea lipuo',
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);

        DB::table('application_translations')
            ->where('translation_key', 'menu.recent_grievances')
            ->where('sesotho_text', 'Linyenyefatso ea Lefelo')
            ->update([
                'sesotho_text' => 'Litletlebo tsa morao-rao',
                'updated_at' => now(),
            ]);

        $uiTranslations = [
            'menu.home' => ['Home', 'Lehae'],
            'menu.back' => ['Back', 'Morao'],
            'menu.actions' => ['Actions', 'Liketso'],
            'menu.select_all' => ['Select all', 'Khetha tsohle'],
            'menu.select_row' => ['Select row', 'Khetha mola'],
            'menu.ascending' => ['Ascending', 'Nyolohang'],
            'menu.descending' => ['Descending', 'Theohang'],
            'menu.hide_column' => ['Hide column', 'Pata kholomo'],
            'menu.reset' => ['Reset', 'Seta bocha'],
            'menu.active' => ['Active', 'E sebetsa'],
            'menu.inactive' => ['Inactive', 'Ha e sebetse'],
            'menu.email_settings' => ['Email Settings', 'Litlhophiso tsa Imeile'],
            'menu.sms_settings' => ['SMS Settings', 'Litlhophiso tsa SMS'],
            'menu.cancel' => ['Cancel', 'Hlakola'],
            'menu.delete' => ['Delete', 'Hlakola'],
            'menu.delete_selected' => ['Delete selected', 'Hlakola tse khethiloeng'],
            'menu.edit' => ['Edit', 'Fetola'],
            'menu.new_user' => ['New User', 'Mosebelisi e mocha'],
            'menu.new_role' => ['New Role', 'Karolo e ncha'],
            'menu.new_permission' => ['New Permission', 'Tumello e ncha'],
            'menu.list_resource' => ['List :resource', 'Lenane la :resource'],
            'menu.new_resource' => ['New :resource', ':resource e ncha'],
            'menu.clear_filters' => ['Clear filters', 'Hlakola lisefa'],
            'menu.search' => ['Search', 'Batla'],
            'menu.search_placeholder' => ['Search...', 'Batla...'],
            'menu.no_results' => ['No results.', 'Ha ho liphetho.'],
            'menu.no_results_found' => ['No results found.', 'Ha ho liphetho tse fumanoeng.'],
            'menu.this_record' => ['this record', 'rekoto ena'],
            'menu.cannot_be_undone' => ['This action cannot be undone.', 'Ketso ena e ke ke ea etsolloa.'],
            'menu.row' => ['row', 'mola'],
            'menu.rows' => ['rows', 'mela'],
            'menu.selected_count' => [':count selected', ':count tse khethiloeng'],
            'menu.export' => ['Export', 'Romella kantle'],
            'menu.import' => ['Import', 'Kenya'],
            'menu.view_all' => ['View all', 'Sheba tsohle'],
            'menu.view' => ['View', 'Sheba'],
            'menu.rows_per_page' => ['Rows per page', 'Mela ka leqephe'],
            'menu.showing' => ['Showing', 'E bontša'],
            'menu.of' => ['of', 'ho'],
            'menu.show' => ['Show', 'Bontša'],
            'menu.entries' => ['entries', 'likeno'],
            'menu.toggle_columns' => ['Toggle columns', 'Fetola likholomo'],
            'menu.excel' => ['Excel (.xlsx)', 'Excel (.xlsx)'],
            'menu.csv' => ['CSV', 'CSV'],
            'menu.pdf' => ['PDF', 'PDF'],
            'menu.print' => ['Print', 'Hatisa'],
            'menu.import_records' => ['Import records', 'Kenya lirekoto'],
            'menu.import_file_description' => [
                'Upload an .xlsx or .csv file matching the expected columns.',
                'Kenya faele ea .xlsx kapa .csv e lumellanang le likholomo tse hlokahalang.',
            ],
            'menu.importing' => ['Importing…', 'E kenya…'],
            'menu.username' => ['Username', 'Lebitso la mosebelisi'],
            'menu.email' => ['Email', 'Imeile'],
            'menu.phone' => ['Phone', 'Mohala'],
            'menu.role' => ['Role', 'Karolo'],
            'menu.status' => ['Status', 'Boemo'],
            'menu.created' => ['Created', 'E entsoe'],
            'menu.code' => ['Code', 'Khoutu'],
            'menu.name' => ['Name', 'Lebitso'],
            'menu.name_st' => ['Name (ST)', 'Lebitso (Sesotho)'],
            'menu.profile_settings' => ['Profile', 'Profaele'],
            'menu.reports' => ['Reports', 'Litlaleho'],
            'menu.report_summary' => ['Summary', 'Kakaretso'],
            'menu.report_annex' => ['Annex', 'Sehlomathiso'],
            'menu.report_detailed' => ['Detailed', 'Tlaleho e qaqileng'],
            'menu.investigation_reports' => [
                'Investigation reports (A6)',
                'Litlaleho tsa lipatlisiso (A6)',
            ],
            'Current password' => ['Current password', 'Phasewete ea hona joale'],
            'New password (optional)' => [
                'New password (optional)',
                'Phasewete e ncha (ha e tlamehe)',
            ],
            'Confirm new password' => ['Confirm new password', 'Netefatsa phasewete e ncha'],
            'Required only if changing your password' => [
                'Required only if changing your password',
                'E hlokahala feela haeba u fetola phasewete ea hau',
            ],
            'Leave blank to keep current password' => [
                'Leave blank to keep current password',
                'Tlohela e se na letho ho boloka phasewete ea hona joale',
            ],
            'Settings' => ['Settings', 'Litlhophiso'],
            'Log out' => ['Log out', 'Tsoa'],
        ];

        $uiTranslations += [
            'menu.account_security' => ['Account security', 'Tšireletso ea akhaonto'],
            'menu.recent_grievances' => ['Recent Grievances', 'Litletlebo tsa morao-rao'],
            'Complainant accepted' => ['Complainant accepted', 'Moqosi o amohetse'],
            'Complainant not accepted' => ['Complainant not accepted', 'Moqosi ha a amohele'],
            'Grievances by channel' => ['Grievances by channel', 'Litletlebo ka mocha'],
            'Grievance status' => ['Grievance status', 'Boemo ba tletlebo'],
            'Lodge a grievance by voice' => ['Lodge a grievance by voice', 'Ngolisa tletlebo ka lentsoe'],
            'Action accepted by complainant' => ['Action accepted by complainant', 'Ketso e amohetsoeng ke moqosi'],
            'Projects by Region' => ['Projects by Region', 'Merero ka sebaka'],
            'Reports by category' => ['Reports by category', 'Litletlebo ka sehlopha'],
            'Regional — by district' => ['Regional — by district', 'Libaka — ka setereke'],
            'Accepted' => ['Accepted', 'E amohetsoe'],
            'Not accepted' => ['Not accepted', 'Ha e amoheloe'],
            'Pending review' => ['Pending review', 'E emetse tlhahlobo'],

            'Application Settings' => ['Application Settings', 'Litlhophiso tsa Sesebelisoa'],
            'Configure organization identity, contact channels, and site-wide behavior.' => [
                'Configure organization identity, contact channels, and site-wide behavior.',
                'Hlophisa boitsebiso ba mokhatlo, litsela tsa puisano, le tšebetso ea sebaka sohle.',
            ],
            'Identity' => ['Identity', 'Boitsebiso'],
            'Branding' => ['Branding', 'Ponahalo'],
            'Location' => ['Location', 'Sebaka'],
            'Contact & Socials' => ['Contact & Socials', 'Puisano le mecha ea sechaba'],
            'SEO' => ['SEO', 'SEO'],
            'GRMS Config' => ['GRMS Config', 'Litlhophiso tsa GRMS'],
            'Legal & Footer' => ['Legal & Footer', 'Melao le botlaaseng'],
            'Project Name' => ['Project Name', 'Lebitso la morero'],
            'Slug' => ['Slug', 'Lebitso la URL'],
            'Short Name' => ['Short Name', "Lebitso le khuts'oane"],
            'Tagline' => ['Tagline', 'Lepetjo'],
            'Description' => ['Description', 'Tlhaloso'],
            'Logo' => ['Logo', 'Letšoao'],
            'PNG, JPG or SVG, up to 2MB' => ['PNG, JPG or SVG, up to 2MB', 'PNG, JPG kapa SVG, ho fihla ho 2MB'],
            'Favicon' => ['Favicon', 'Letšoao la sebatli'],
            'PNG or ICO, up to 512KB' => ['PNG or ICO, up to 512KB', 'PNG kapa ICO, ho fihla ho 512KB'],
            'Primary Color' => ['Primary Color', 'Mmala oa mantlha'],
            'Secondary Color' => ['Secondary Color', 'Mmala oa bobeli'],
            'Site Theme' => ['Site Theme', 'Sehlooho sa sebaka'],
            'Default' => ['Default', 'Ea kamehla'],
            'Laterite Road' => ['Laterite Road', 'Tsela ea Laterite'],
            'Lesotho Theme 2' => ['Lesotho Theme 2', 'Sehlooho sa Lesotho 2'],
            'Select a site theme' => ['Select a site theme', 'Khetha sehlooho sa sebaka'],
            'Address' => ['Address', 'Aterese'],
            'District' => ['District', 'Setereke'],
            'Select a district' => ['Select a district', 'Khetha setereke'],
            'Latitude' => ['Latitude', 'Latitude'],
            'Longitude' => ['Longitude', 'Longitude'],
            'Email' => ['Email', 'Imeile'],
            'Phone' => ['Phone', 'Mohala'],
            'WhatsApp' => ['WhatsApp', 'WhatsApp'],
            'Facebook URL' => ['Facebook URL', 'URL ea Facebook'],
            'LinkedIn URL' => ['LinkedIn URL', 'URL ea LinkedIn'],
            'YouTube URL' => ['YouTube URL', 'URL ea YouTube'],
            'X / Twitter URL' => ['X / Twitter URL', 'URL ea X / Twitter'],
            'Instagram URL' => ['Instagram URL', 'URL ea Instagram'],
            'SEO Title' => ['SEO Title', 'Sehlooho sa SEO'],
            'SEO Keywords' => ['SEO Keywords', 'Mantsoe a bohlokoa a SEO'],
            'comma, separated, keywords' => ['comma, separated, keywords', 'Mantsoe a bohlokoa a arotsoeng ka koma'],
            'SEO Description' => ['SEO Description', 'Tlhaloso ea SEO'],
            'OG Image' => ['OG Image', 'Setšoantšo sa OG'],
            'Used when the site is shared on social media' => [
                'Used when the site is shared on social media',
                'E sebelisoa ha sebaka se arolelanoa mecheng ea sechaba.',
            ],
            'Robots Meta' => ['Robots Meta', 'Meta ea Robots'],
            'Twitter Card Type' => ['Twitter Card Type', 'Mofuta oa karete ea Twitter'],
            'Canonical URL' => ['Canonical URL', 'URL ea mantlha'],
            'Level 1 SLA (hours)' => ['Level 1 SLA (hours)', 'SLA ea boemo ba 1 (lihora)'],
            'Level 2 SLA (days)' => ['Level 2 SLA (days)', 'SLA ea boemo ba 2 (matsatsi)'],
            'Level 3 SLA (days)' => ['Level 3 SLA (days)', 'SLA ea boemo ba 3 (matsatsi)'],
            'Default Language' => ['Default Language', 'Puo ea kamehla'],
            'English' => ['English', 'Senyesemane'],
            'Sesotho' => ['Sesotho', 'Sesotho'],
            'Support Hours' => ['Support Hours', 'Lihora tsa tšehetso'],
            'Mon–Fri, 8am–4:30pm' => ['Mon–Fri, 8am–4:30pm', 'Mantaha–Labohlano, 8:00–16:30'],
            'Anonymous Submissions' => ['Anonymous Submissions', 'Litletlebo tse sa boleleng lebitso'],
            'Enabled' => ['Enabled', 'E lumelletsoe'],
            'Disabled' => ['Disabled', 'E holofalitsoe'],
            'Maintenance Mode' => ['Maintenance Mode', 'Mokhoa oa tlhokomelo'],
            'On' => ['On', 'E buletsoe'],
            'Off' => ['Off', 'E timme'],
            'Footer Text' => ['Footer Text', 'Mongolo oa botlaaseng'],
            'Privacy Policy URL' => ['Privacy Policy URL', 'URL ea leano la lekunutu'],
            'Terms URL' => ['Terms URL', 'URL ea lipehelo'],
            'Back' => ['Back', 'Morao'],
            'Saving…' => ['Saving…', 'E ea boloka…'],
            'Save changes' => ['Save changes', 'Boloka liphetoho'],
            'Next' => ['Next', 'E latelang'],

            'Account security' => ['Account security', 'Tšireletso ea akhaonto'],
            'Manage password rotation, login throttling, and locked accounts.' => [
                'Manage password rotation, login throttling, and locked accounts.',
                'Laola nako ea ho fetola phasewete, meeli ea ho kena, le liakhaonto tse notletsoeng.',
            ],
            'Save security settings' => ['Save security settings', 'Boloka litlhophiso tsa tšireletso'],
            'Require password change on first login' => [
                'Require password change on first login',
                'Qobella ho fetola phasewete ha u kena lekhetlo la pele',
            ],
            'Applies to new accounts and existing users marked for a password change. Super Admin accounts are exempt.' => [
                'Applies to new accounts and existing users marked for a password change. Super Admin accounts are exempt.',
                'E sebetsa liakhaontong tse ncha le basebelising ba lokelang ho fetola phasewete. Liakhaonto tsa Super Admin ha li amehe.',
            ],
            'Password expiry (days)' => ['Password expiry (days)', 'Nako ea ho felloa ke phasewete (matsatsi)'],
            'Login attempts per minute' => ['Login attempts per minute', 'Boiteko ba ho kena ka motsotso'],
            'Failed attempts before account lock' => ['Failed attempts before account lock', 'Boiteko bo fosahetseng pele akhaonto e notleloa'],
            'Locked accounts' => ['Locked accounts', 'Liakhaonto tse notletsoeng'],
            'Locked users cannot sign in until a Super Admin unlocks the account.' => [
                'Locked users cannot sign in until a Super Admin unlocks the account.',
                'Basebelisi ba notletsoeng ba ke ke ba kena ho fihlela Super Admin a bula akhaonto.',
            ],
            'User' => ['User', 'Mosebelisi'],
            'Failed attempts' => ['Failed attempts', 'Boiteko bo fosahetseng'],
            'Locked at' => ['Locked at', 'Nako ea ho notleloa'],
            'Action' => ['Action', 'Ketso'],
            'Unlock' => ['Unlock', 'Bula'],
            'No locked accounts.' => ['No locked accounts.', 'Ha ho liakhaonto tse notletsoeng.'],
            'Previous' => ['Previous', 'E fetileng'],

            'Grievance Intake Security' => ['Grievance Intake Security', 'Tšireletso ea kamohelo ea litletlebo'],
            'Grievance Intake' => ['Grievance Intake', 'Kamohelo ea litletlebo'],
            'Configure public grievance submission limits, IP controls, duplicate detection, and bot verification.' => [
                'Configure public grievance submission limits, IP controls, duplicate detection, and bot verification.',
                'Hlophisa meeli ea ho romela litletlebo tsa sechaba, taolo ea li-IP, ho lemoha tse phetoang, le netefatso ea bot.',
            ],
            'Submissions per IP per minute' => ['Submissions per IP per minute', 'Litletlebo ka IP ka motsotso'],
            'Duplicate detection window (hours)' => ['Duplicate detection window (hours)', 'Nako ea ho lemoha tse phetoang (lihora)'],
            'Whitelisted IP addresses' => ['Whitelisted IP addresses', 'Liaterese tsa IP tse lumelletsoeng'],
            'One IP address per line' => ['One IP address per line', "Kenya aterese e le 'ngoe ea IP moleng ka mong"],
            'Whitelisted addresses bypass the submission rate limit.' => [
                'Whitelisted addresses bypass the submission rate limit.',
                'Liaterese tse lumelletsoeng ha li thibeloe ke moeli oa ho romela litletlebo.',
            ],
            'Blacklisted IP addresses' => ['Blacklisted IP addresses', 'Liaterese tsa IP tse thibetsoeng'],
            'One IP address per line. Blocked addresses cannot lodge grievances.' => [
                'One IP address per line. Blocked addresses cannot lodge grievances.',
                "Kenya aterese e le 'ngoe ea IP moleng ka mong. Liaterese tse thibetsoeng ha li khone ho romela litletlebo.",
            ],
            'Bot verification provider' => ['Bot verification provider', 'Mofani oa netefatso ea bot'],
            'Built-in math challenge (default)' => ['Built-in math challenge (default)', 'Potso ea lipalo e hahelletsoeng (ea kamehla)'],
            'Cloudflare Turnstile' => ['Cloudflare Turnstile', 'Cloudflare Turnstile'],
            'Create a Turnstile widget in Cloudflare, then enter its site key and secret key. The built-in challenge remains active until Cloudflare is selected and configured.' => [
                'Create a Turnstile widget in Cloudflare, then enter its site key and secret key. The built-in challenge remains active until Cloudflare is selected and configured.',
                'Etsa Turnstile widget ho Cloudflare, ebe u kenya site key le secret key. Potso e hahelletsoeng e tla tsoela pele ho sebetsa ho fihlela Cloudflare e khethoa le ho hlophisoa.',
            ],
            'Cloudflare site key' => ['Cloudflare site key', 'Site key ea Cloudflare'],
            'Cloudflare secret key' => ['Cloudflare secret key', 'Secret key ea Cloudflare'],
            'Saved securely; leave blank to keep current key' => [
                'Saved securely; leave blank to keep current key',
                'E bolokiloe ka tšireletso; siea e se na letho ho boloka senotlolo sa hona joale',
            ],
            'Enter the Turnstile secret key' => ['Enter the Turnstile secret key', 'Kenya secret key ea Turnstile'],
        ];

        $uiTranslations += [
            'Mr' => ['Mr', 'Monghali'],
            'Mrs' => ['Mrs', 'Mofumahali'],
            'Miss' => ['Miss', 'Mofumahatsana'],
            'Ms' => ['Ms', 'Mofumahali'],
            'Other' => ['Other', 'Tse ling'],
            'Yes' => ['Yes', 'Ee'],
            'No' => ['No', 'Che'],
            'Sensitive' => ['Sensitive', 'E hlokolosi'],
            'Register Grievance' => ['Register Grievance', 'Ngolisa Tletlebo'],
            'Register a new grievance on behalf of a complainant.' => [
                'Register a new grievance on behalf of a complainant.',
                'Ngolisa tletlebo e ncha molemong oa moqosi.',
            ],
            'Grievances' => ['Grievances', 'Litletlebo'],
            'Category and place' => ['Category and place', 'Sehlopha sa tletlebo le sebaka'],
            'Incident date' => ['Incident date', 'Letsatsi la ketsahalo'],
            'What is this about?' => ['What is this about?', 'Tletlebo ee e mabapi le eng?'],
            'Select a category' => ['Select a category', 'Khetha sehlopha'],
            'Intake Channel' => ['Intake Channel', 'Mokhoa oa ho amohela tletlebo'],
            'How did this complaint reach you?' => [
                'How did this complaint reach you?',
                'Tletlebo ee e fihlile joang ho uena?',
            ],
            'Where did this happen?' => ['Where did this happen?', 'Tletlebo e etsahetse hokae?'],
            'Capturing…' => ['Capturing…', 'E ntse e nka…'],
            'Use my location' => ['Use my location', 'Sebelisa sebaka sa ka'],
            'Location details' => ['Location details', 'Lintlha tsa sebaka'],
            'Landmark, village or nearest town' => [
                'Landmark, village or nearest town',
                'Letšoao la sebaka, motse kapa toropo e haufi',
            ],
            'Map location' => ['Map location', "Sebaka 'mapeng"],
            'Incident and resolution — Appendix 3' => [
                'Incident and resolution — Appendix 3',
                'Ketsahalo le tharollo — Sehlomathiso sa 3',
            ],
            'Have you tried to resolve this informally?' => [
                'Have you tried to resolve this informally?',
                'Na u lekile ho rarolla taba ee ka mokhoa o sa reroang?',
            ],
            'Select' => ['Select', 'Khetha'],
            'Informal resolution attempt details' => [
                'Informal resolution attempt details',
                'Lintlha tsa boiteko ba tharollo e sa reroang',
            ],
            'Have you previously lodged a grievance about this matter?' => [
                'Have you previously lodged a grievance about this matter?',
                'Na u kile ua tlaleha tletlebo ka taba ee?',
            ],
            'Previous grievance details' => [
                'Previous grievance details',
                'Lintlha tsa tletlebo e fetileng',
            ],
            'Have you lodged this with another agency?' => [
                'Have you lodged this with another agency?',
                'Na u tlalehile taba ee setsing se seng?',
            ],
            'Other agency name' => ['Other agency name', 'Lebitso la setsi se seng'],
            'People involved' => ['People involved', 'Batho ba amehang'],
            'What outcome or resolution are you seeking?' => [
                'What outcome or resolution are you seeking?',
                'U kopa sephetho kapa tharollo efe?',
            ],
            'Describe the grievance in detail…' => [
                'Describe the grievance in detail…',
                'Hlalosa tletlebo ka botlalo…',
            ],
            'Evidence Attachments' => ['Evidence Attachments', 'Lifaele tsa bopaki'],
            'Maximum files reached' => [
                'Maximum files reached',
                'Palo e phahameng ea lifaele e fihlile',
            ],
            'Drop the file(s) here…' => [
                'Drop the file(s) here…',
                'Lahlela faele mona…',
            ],
            'Drag & drop, or click to select' => [
                'Drag & drop, or click to select',
                'Hula faele u e behe mona, kapa tobetsa ho e khetha',
            ],
            'File was rejected.' => ['File was rejected.', 'Faele ha ea amoheloa.'],
            'Remove current file' => ['Remove current file', 'Tlosa faele ea hona joale'],
            'Remove file' => ['Remove file', 'Tlosa faele'],
            'Current file' => ['Current file', 'Faele ea hona joale'],
            'Current' => ['Current', 'Ea hona joale'],
            'Images, video, audio or PDF — up to 5 files, 20MB each.' => [
                'Images, video, audio or PDF — up to 5 files, 20MB each.',
                "Litšoantšo, video, molumo kapa PDF — lifaele tse fihlang ho tse 5, 20MB ka 'ngoe.",
            ],
            'Complainant details — Appendix 3' => [
                'Complainant details — Appendix 3',
                'Lintlha tsa moqosi — Sehlomathiso sa 3',
            ],
            'Anonymous Submission' => [
                'Anonymous Submission',
                'Ho romela tletlebo u sa bolele lebitso',
            ],
            'Anonymous' => ['Anonymous', 'Ha a tsejoe'],
            'Named' => ['Named', 'E nang le lebitso'],
            'Title' => ['Title', 'Tlotla'],
            'First name' => ['First name', 'Lebitso'],
            'Surname' => ['Surname', 'Fane'],
            'Mobile phone' => ['Mobile phone', 'Mohala oa letsoho'],
            'Postal address' => ['Postal address', 'Aterese ea poso'],
            'Postcode' => ['Postcode', 'Khoutu ea poso'],
            'Preferred contact method' => [
                'Preferred contact method',
                'Mokhoa oo u khethang ho ikopanya le uena',
            ],
            'Mobile' => ['Mobile', 'Mohala oa letsoho'],
            'Letter' => ['Letter', 'Lengolo'],
            'Anonymous submission — complainant details will not be recorded.' => [
                'Anonymous submission — complainant details will not be recorded.',
                'Ha tletlebo e romeloa ntle le lebitso, lintlha tsa moqosi li ke ke tsa bolokoa.',
            ],
            'Complainant acknowledgement — Appendix 3' => [
                'Complainant acknowledgement — Appendix 3',
                'Netefatso ea moqosi — Sehlomathiso sa 3',
            ],
            'The complainant confirms that the information above is true and correct to the best of their knowledge. The RD Officer has read or reviewed the statement with them.' => [
                'The complainant confirms that the information above is true and correct to the best of their knowledge. The RD Officer has read or reviewed the statement with them.',
                'Moqosi o tiisa hore lintlha tse ka holimo ke ’nete ho latela tsebo ea hae. Ofisiri ea Road Directorate e mo ballletse kapa e hlahlobile polelo ena le eena.',
            ],
            'Complainant signature / typed name' => [
                'Complainant signature / typed name',
                'Tshaeno ea moqosi / lebitso le ngotsoeng',
            ],
            'Acknowledgement date' => ['Acknowledgement date', 'Letsatsi la netefatso'],
            'Confirm the complainant acknowledgement before lodging this grievance.' => [
                'Confirm the complainant acknowledgement before lodging this grievance.',
                'Netefatsa tumello ea moqosi pele u ngolisa tletlebo ena.',
            ],
            'Geolocation is not supported by your browser.' => [
                'Geolocation is not supported by your browser.',
                'Sebatli sa hau ha se tšehetse ho fumana sebaka.',
            ],
            'The map could not be loaded. You can still enter the coordinates manually.' => [
                'The map could not be loaded. You can still enter the coordinates manually.',
                'Ho sitiloe ho bula mapa. U ntse u ka kenya likhokahanyo ka letsoho.',
            ],
            'Loading Interactive GIS Map...' => [
                'Loading Interactive GIS Map...',
                'Mapa oa GIS o buisanang oa laeloa…',
            ],
            'Location: :latitude, :longitude' => [
                'Location: :latitude, :longitude',
                'Sebaka: :latitude, :longitude',
            ],
            'Selected Location: Lat :latitude, Lng :longitude' => [
                'Selected Location: Lat :latitude, Lng :longitude',
                'Sebaka se khethiloeng: Lat :latitude, Lng :longitude',
            ],
            'Click map to adjust' => ['Click map to adjust', 'Tobetsa mmapeng ho lokisa'],
            'Click anywhere on map to select location coordinates' => [
                'Click anywhere on map to select location coordinates',
                'Tobetsa kae kapa kae mmapeng ho khetha likhokahanyo tsa sebaka.',
            ],
            'No map coordinates provided' => [
                'No map coordinates provided',
                'Ha ho likhokahanyo tsa sebaka tse fanoeng',
            ],
            'Location permission denied. Please enable it in your browser settings.' => [
                'Location permission denied. Please enable it in your browser settings.',
                'Tumello ea sebaka e hanetsoe. E lumelle litlhophisong tsa sebatli.',
            ],
            'Location request timed out. Please try again.' => [
                'Location request timed out. Please try again.',
                'Kopo ea sebaka e nkile nako e telele. Ka kopo leka hape.',
            ],
            'Unable to retrieve location. Please try again.' => [
                'Unable to retrieve location. Please try again.',
                'Ha hoa khoneha ho fumana sebaka. Ka kopo leka hape.',
            ],
            'RD Website' => ['RD Website', 'Webosaete ea Road Directorate'],
            'Mobile App' => ['Mobile App', 'Sesebelisoa sa mohala'],
            'SMS' => ['SMS', 'SMS'],
            'USSD' => ['USSD', 'USSD'],
            'WhatsApp' => ['WhatsApp', 'WhatsApp'],
            'Helpdesk Officer' => ['Helpdesk Officer', 'Ofisiri ea lefapha la thuso'],
            'Community Liaison Officer' => [
                'Community Liaison Officer',
                'Ofisiri ea khokahano ea sechaba',
            ],
            'Roads Directorate Office' => [
                'Roads Directorate Office',
                'Ofisi ea Road Directorate',
            ],
            'Grievance Box' => ['Grievance Box', 'Lebokose la litletlebo'],
            'Grievance Redress Committee' => [
                'Grievance Redress Committee',
                'Komiti ea tharollo ea litletlebo',
            ],
            'Multi-stakeholder Community Forum' => [
                'Multi-stakeholder Community Forum',
                'Foramo ea sechaba ea ba nang le kabelo',
            ],
            'Chief / Community Councillor' => [
                'Chief / Community Councillor',
                'Morena / Mokhanselara oa sechaba',
            ],
            'Social Media' => ['Social Media', 'Mecha ea litaba ea sechaba'],

            'Voice grievance inbox' => [
                'Voice grievance inbox',
                'Lenane la litletlebo tsa lentsoe',
            ],
            'Listen to recordings, transcribe and translate them, then file the grievance.' => [
                'Listen to recordings, transcribe and translate them, then file the grievance.',
                'Mamela lirekoto, u ngole le ho fetolela mantsoe, ebe u ngolisa tletlebo.',
            ],
            'recordings' => ['recordings', 'lirekoto'],
            'Language' => ['Language', 'Puo'],
            'Received' => ['Received', 'E amohetsoe'],
            'Assigned to' => ['Assigned to', 'E abetsoe'],
            'Status' => ['Status', 'Boemo'],
            'Grievance' => ['Grievance', 'Tletlebo'],
            'Review' => ['Review', 'Hlahloba'],
            'Unknown' => ['Unknown', 'Ha e tsejoe'],
            'Unassigned' => ['Unassigned', 'Ha e abeloa motho'],
            'No voice recordings have been received.' => [
                'No voice recordings have been received.',
                'Ha ho lirekoto tsa litletlebo tsa lentsoe tse amohetsoeng.',
            ],
            'Voice grievance pages' => [
                'Voice grievance pages',
                'Maqephe a litletlebo tsa lentsoe',
            ],
            'Review :reference' => ['Review :reference', 'Hlahloba :reference'],
            'Reviewed' => ['Reviewed', 'E hlahlobiloe'],
            'Filed' => ['Filed', 'E ngolisitsoe'],
            'Review voice grievance' => [
                'Review voice grievance',
                'Hlahloba tletlebo ea lentsoe',
            ],
            'Back to inbox' => ['Back to inbox', 'Khutlela lenaneng'],
            'Audio recording' => ['Audio recording', 'Rekoto ea molumo'],
            'Language reported' => ['Language reported', 'Puo e tlalehiloeng'],
            'Contact phone' => ['Contact phone', 'Nomoro ea mohala ea puisano'],
            'Not provided' => ['Not provided', 'Ha ea fanoa'],
            'Audio recording :reference' => [
                'Audio recording :reference',
                'Rekoto ea molumo :reference',
            ],
            'Already filed' => ['Already filed', 'E se e ngolisitsoe'],
            'Grievance reference' => ['Grievance reference', 'Referense ea tletlebo'],
            'Officer review' => ['Officer review', 'Tlhahlobo ea ofisiri'],
            'Enter what the caller said, then prepare an English translation. Review it against the audio before filing.' => [
                'Enter what the caller said, then prepare an English translation. Review it against the audio before filing.',
                'Ngola mantsoe a letsitseng, ebe u lokisa phetolelo ea Senyesemane. E hlahlobe u e bapisa le rekoto pele u ngolisa tletlebo.',
            ],
            'Language detected by officer' => [
                'Language detected by officer',
                'Puo e khethiloeng ke ofisiri',
            ],
            'Select language' => ['Select language', 'Khetha puo'],
            'Original-language transcript' => [
                'Original-language transcript',
                'Mongolo oa puo ea pele',
            ],
            'English translation' => ['English translation', 'Phetolelo ea Senyesemane'],
            'Grievance category' => ['Grievance category', 'Sehlopha sa tletlebo'],
            'Select category before filing' => [
                'Select category before filing',
                'Khetha sehlopha pele u ngolisa tletlebo',
            ],
            'District (optional)' => ['District (optional)', 'Setereke (ha se tlamehe)'],
            'Select district' => ['Select district', 'Khetha setereke'],
            'Save transcript' => ['Save transcript', 'Boloka mongolo'],
            'File regular grievance' => ['File regular grievance', 'Ngolisa tletlebo'],

            'Filter grievance totals and group them by year, month, division, or category type.' => [
                'Filter grievance totals and group them by year, month, division, or category type.',
                'Sefa kakaretso ea litletlebo ’me u li arole ka selemo, khoeli, lekala kapa sehlopha.',
            ],
            'Year' => ['Year', 'Selemo'],
            'Month' => ['Month', 'Khoeli'],
            'Division' => ['Division', 'Lekala'],
            'Category type' => ['Category type', 'Mofuta oa sehlopha'],
            'Summary by :group' => ['Summary by :group', 'Kakaretso ka :group'],
            'Total lodged' => ['Total lodged', 'Kakaretso ea tse rometsoeng'],
            'Pending' => ['Pending', 'Tse emetseng'],
            'Resolved' => ['Resolved', 'Tse rarollotsoeng'],
            'Category-wise grievance totals, including current pending and resolved cases.' => [
                'Category-wise grievance totals, including current pending and resolved cases.',
                'Kakaretso ea litletlebo ka sehlopha, ho kenyeletsoa tse emetseng le tse rarollotsoeng.',
            ],
            'Grievances by category type' => [
                'Grievances by category type',
                'Litletlebo ka mofuta oa sehlopha',
            ],
            'Grievances that have reached a resolved or closed status, or have an approved resolution.' => [
                'Grievances that have reached a resolved or closed status, or have an approved resolution.',
                'Litletlebo tse rarollotsoeng, tse koetsoeng kapa tse nang le tharollo e amohetsoeng.',
            ],
            'Reference' => ['Reference', 'Referense'],
            'Date lodged' => ['Date lodged', 'Letsatsi la ho romeloa'],
            'Finalized / approved' => ['Finalized / approved', 'E phethetsoe / e amohetsoe'],
            'Approved by' => ['Approved by', 'E amohetsoe ke'],
            'No finalized grievances found.' => [
                'No finalized grievances found.',
                'Ha ho litletlebo tse phethetsoeng tse fumanoeng.',
            ],
            'Detailed report pages' => [
                'Detailed report pages',
                'Maqephe a tlaleho e qaqileng',
            ],
            'No report data is available.' => [
                'No report data is available.',
                'Ha ho lintlha tsa tlaleho tse fumanehang.',
            ],
            'All districts' => ['All districts', 'Litereke tsohle'],
            'All divisions' => ['All divisions', 'Makala ohle'],
            'All categories' => ['All categories', 'Lihlopha tsohle'],
            'All statuses' => ['All statuses', 'Maemo ohle'],
            'Submitted' => ['Submitted', 'E rometsoe'],
            'Acknowledged' => ['Acknowledged', 'E amohetsoe'],
            'Allocated to division' => ['Allocated to division', 'E abetsoe lekala'],
            'Allocated to section' => ['Allocated to section', 'E abetsoe karolo'],
            'Reallocation required' => [
                'Reallocation required',
                'Ho hlokahala ho abela hape',
            ],
            'Assigned to officer' => ['Assigned to officer', 'E abetsoe ofisiri'],
            'Assigned' => ['Assigned', 'E abetsoe'],
            'In progress' => ['In progress', 'E ntse e sebetsoa'],
            'Escalated' => ['Escalated', 'E phahamiselitsoe'],
            'Closed' => ['Closed', 'E koetsoe'],
            'Group by' => ['Group by', 'Arola ka'],
            'Apply filters' => ['Apply filters', 'Sebelisa lisefa'],
            'Clear' => ['Clear', 'Hlakola'],
            'Reports' => ['Reports', 'Litlaleho'],
            'Create' => ['Create', 'Etsa'],
            'Edit' => ['Edit', 'Fetola'],
            'Delete' => ['Delete', 'Hlakola'],
            'Create report' => ['Create report', 'Etsa tlaleho'],
            'Investigation reports (A6)' => [
                'Investigation reports (A6)',
                'Litlaleho tsa lipatlisiso (A6)',
            ],
            'Edit investigation report' => [
                'Edit investigation report',
                'Fetola tlaleho ea lipatlisiso',
            ],
            'Delete investigation report' => [
                'Delete investigation report',
                'Hlakola tlaleho ea lipatlisiso',
            ],
            'Delete this investigation report?' => [
                'Delete this investigation report?',
                'Na u batla ho hlakola tlaleho ee ea lipatlisiso?',
            ],
            'Investigation report' => ['Investigation report', 'Tlaleho ea lipatlisiso'],
            'Name of complainant' => ['Name of complainant', 'Lebitso la moqosi'],
            'Complainant' => ['Complainant', 'Moqosi'],
            'Investigating officer' => ['Investigating officer', 'Ofisiri e etsang lipatlisiso'],
            'Finding' => ['Finding', 'Qeto'],
            'Appendix 6 (A6) Investigation Reports' => [
                'Appendix 6 (A6) Investigation Reports',
                'Sehlomathiso sa 6 (A6): Litlaleho tsa lipatlisiso',
            ],
            'Create and manage the investigating officer’s report for a registered grievance.' => [
                'Create and manage the investigating officer’s report for a registered grievance.',
                'Etsa le ho laola tlaleho ea ofisiri ea lipatlisiso bakeng sa tletlebo e ngolisitsoeng.',
            ],
            'Search by reference, complainant or investigator' => [
                'Search by reference, complainant or investigator',
                'Batla ka referense, moqosi kapa mofuputsi',
            ],
            'New investigation report' => [
                'New investigation report',
                'Tlaleho e ncha ea lipatlisiso',
            ],
            'Investigation report :ref.' => [
                'Investigation report :ref.',
                'Tlaleho ea lipatlisiso :ref.',
            ],
            'Back to reports' => ['Back to reports', 'Khutlela litlalehong'],
            'Appendix 6 (A6) Investigation Report' => [
                'Appendix 6 (A6) Investigation Report',
                'Sehlomathiso sa 6 (A6): Tlaleho ea lipatlisiso',
            ],
            'Details of grievance / summary' => [
                'Details of grievance / summary',
                'Lintlha tsa tletlebo / kakaretso',
            ],
            'Investigation process' => ['Investigation process', 'Mokhoa oa lipatlisiso'],
            'Describe the documents collected, people interviewed, and steps taken.' => [
                'Describe the documents collected, people interviewed, and steps taken.',
                'Hlalosa litokomane tse bokelletsoeng, batho ba botsitsoeng le mehato e nkuoeng.',
            ],
            'Review of grievance and reasoning' => [
                'Review of grievance and reasoning',
                'Tlhahlobo ea tletlebo le mabaka a qeto',
            ],
            'Respond to each issue and explain the finding with reference to the evidence.' => [
                'Respond to each issue and explain the finding with reference to the evidence.',
                'Araba ntlha ka ’ngoe ’me u hlalose qeto u ipapisitse le bopaki.',
            ],
            'Overall finding' => ['Overall finding', 'Qeto e akaretsang'],
            'Upheld' => ['Upheld', 'E amohetsoe'],
            'Partially upheld' => ['Partially upheld', 'E amohetsoe ka karolo'],
            'Rejected' => ['Rejected', 'E hannoe'],
            'Select finding' => ['Select finding', 'Khetha qeto'],
            'Proposed resolution' => ['Proposed resolution', 'Tharollo e sisintsoeng'],
            'Required when the grievance is upheld or partially upheld.' => [
                'Required when the grievance is upheld or partially upheld.',
                'E hlokahala ha tletlebo e amohetsoe kapa e amohetsoe ka karolo.',
            ],
            'Registered grievance' => ['Registered grievance', 'Tletlebo e ngolisitsoeng'],
            'Select a formally registered grievance' => [
                'Select a formally registered grievance',
                'Khetha tletlebo e ngolisitsoeng ka molao',
            ],
            'Reference number' => ['Reference number', 'Nomoro ea referense'],
            'Details of grievance' => ['Details of grievance', 'Lintlha tsa tletlebo'],
        ];

        foreach ($uiTranslations as $key => [$englishText, $sesothoText]) {
            if ($key === 'menu.view_all') {
                DB::table('application_translations')
                    ->where('translation_key', $key)
                    ->where('english_text', 'View')
                    ->update(['english_text' => $englishText, 'updated_at' => now()]);
            }

            DB::table('application_translations')
                ->where('translation_key', $key)
                ->where(fn ($query) => $query->whereNull('sesotho_text')->orWhere('sesotho_text', ''))
                ->update(['sesotho_text' => $sesothoText, 'updated_at' => now()]);

            DB::table('application_translations')->insertOrIgnore([
                'translation_key' => $key,
                'english_text' => $englishText,
                'sesotho_text' => $sesothoText,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        Cache::forget('application-translations.all');
    }

    private function loadLocaleDictionary(string $locale): array
    {
        $dictionary = [];
        $jsonPath = base_path("lang/{$locale}.json");

        if (File::exists($jsonPath)) {
            $dictionary = json_decode(File::get($jsonPath), true) ?: [];
        }

        $languagePath = lang_path($locale);
        if (File::isDirectory($languagePath)) {
            foreach (File::files($languagePath) as $file) {
                if ($file->getExtension() === 'php') {
                    $dictionary[$file->getFilenameWithoutExtension()] = require $file->getPathname();
                }
            }
        }

        foreach (File::directories(base_path('Modules')) as $modulePath) {
            $moduleName = strtolower(basename($modulePath));
            $moduleLanguagePath = is_dir("{$modulePath}/lang/{$locale}")
                ? "{$modulePath}/lang/{$locale}"
                : "{$modulePath}/Resources/lang/{$locale}";

            if (! File::isDirectory($moduleLanguagePath)) {
                continue;
            }

            foreach (File::files($moduleLanguagePath) as $file) {
                if ($file->getExtension() === 'php') {
                    $dictionary[$moduleName][$file->getFilenameWithoutExtension()] = require $file->getPathname();
                }
            }
        }

        return $dictionary;
    }

    /**
     * @return array<string, mixed>
     */
    private function flatten(array $values, string $prefix = ''): array
    {
        $result = [];

        foreach ($values as $key => $value) {
            $translationKey = $prefix === '' ? (string) $key : "{$prefix}.{$key}";

            if (is_array($value)) {
                $result += $this->flatten($value, $translationKey);
            } else {
                $result[$translationKey] = $value;
            }
        }

        return $result;
    }
}
