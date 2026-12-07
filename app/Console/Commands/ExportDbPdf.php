<?php

namespace App\Console\Commands;

use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class ExportDbPdf extends Command
{
    protected $signature = 'db:export-pdf
                            {--schema=public : Postgres schema}
                            {--table=* : Only include these tables (repeatable)}
                            {--exclude=* : Exclude these tables (repeatable)}
                            {--output= : Output PDF path (default: storage/app/<database>_design_doc.pdf)}
                            {--title= : Document title}
                            {--client= : Client / project name for the cover page}';

    protected $description = 'Export PostgreSQL table structure to a PDF for design documentation';

    public function handle(): int
    {
        $schema = $this->option('schema');
        $dbName = DB::connection()->getDatabaseName();
        $title = $this->option('title') ?: "{$dbName} Database Design";
        $client = $this->option('client');
        $output = $this->option('output') ?: storage_path("app/{$dbName}_design_doc.pdf");

        $tables = collect(DB::select(
            "SELECT c.oid, c.relname AS name, obj_description(c.oid, 'pg_class') AS description
             FROM pg_class c
             JOIN pg_namespace n ON n.oid = c.relnamespace
             WHERE n.nspname = ? AND c.relkind IN ('r', 'p')
             ORDER BY c.relname",
            [$schema]
        ));

        if ($only = $this->option('table')) {
            $missing = array_diff($only, $tables->pluck('name')->all());
            if ($missing) {
                $this->error('Table(s) not found: '.implode(', ', $missing));

                return self::FAILURE;
            }
            $tables = $tables->whereIn('name', $only);
        }

        $tables = $tables->reject(fn ($t) => in_array($t->name, $this->option('exclude'), true))->values();

        if ($tables->isEmpty()) {
            $this->error('No tables to export.');

            return self::FAILURE;
        }

        $sections = [];
        foreach ($tables as $t) {
            $sections[] = [
                'name' => $t->name,
                'description' => $t->description,
                'columns' => $this->columns($t->oid),
                'pks' => $this->keyColumns($t->oid, 'p'),
                'fks' => $this->keyColumns($t->oid, 'f'),
                'constraints' => $this->constraints($t->oid),
                'indexes' => $this->indexes($t->oid),
            ];
        }

        $html = $this->render($title, $client, $schema, $sections);

        $pdf = Pdf::loadHTML($html)->setPaper('a4', 'landscape');
        $pdf->output(); // render once so we can add page numbers
        $canvas = $pdf->getDomPDF()->getCanvas();
        $font = $pdf->getDomPDF()->getFontMetrics()->get_font('Helvetica', 'normal');
        $canvas->page_text(
            $canvas->get_width() - 90, $canvas->get_height() - 28,
            'Page {PAGE_NUM} of {PAGE_COUNT}', $font, 8, [0.45, 0.45, 0.45]
        );

        @mkdir(dirname($output), 0775, true);
        file_put_contents($output, $pdf->output());

        $this->info("Done: {$tables->count()} table(s) exported -> {$output}");

        return self::SUCCESS;
    }

    // ------------------------------------------------------------------
    // Queries
    // ------------------------------------------------------------------
    private function columns(int $oid): array
    {
        return DB::select(
            'SELECT a.attname AS name,
                    format_type(a.atttypid, a.atttypmod) AS type,
                    NOT a.attnotnull AS nullable,
                    pg_get_expr(d.adbin, d.adrelid) AS default_value,
                    col_description(a.attrelid, a.attnum) AS comment
             FROM pg_attribute a
             LEFT JOIN pg_attrdef d ON d.adrelid = a.attrelid AND d.adnum = a.attnum
             WHERE a.attrelid = ? AND a.attnum > 0 AND NOT a.attisdropped
             ORDER BY a.attnum',
            [$oid]
        );
    }

    private function keyColumns(int $oid, string $type): array
    {
        return array_column(DB::select(
            'SELECT a.attname AS name
             FROM pg_constraint c
             JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = ANY(c.conkey)
             WHERE c.conrelid = ? AND c.contype = ?',
            [$oid, $type]
        ), 'name');
    }

    private function constraints(int $oid): array
    {
        return DB::select(
            "SELECT conname AS name,
                    CASE contype WHEN 'p' THEN 'PRIMARY KEY'
                                 WHEN 'f' THEN 'FOREIGN KEY'
                                 WHEN 'u' THEN 'UNIQUE'
                                 WHEN 'c' THEN 'CHECK'
                                 WHEN 'x' THEN 'EXCLUDE'
                                 ELSE contype::text END AS type,
                    pg_get_constraintdef(oid) AS definition
             FROM pg_constraint
             WHERE conrelid = ?
             ORDER BY contype, conname",
            [$oid]
        );
    }

    private function indexes(int $oid): array
    {
        return DB::select(
            "SELECT ic.relname AS name,
                    CASE WHEN i.indisprimary THEN 'Primary'
                         WHEN i.indisunique THEN 'Unique'
                         ELSE 'Index' END AS kind,
                    pg_get_indexdef(i.indexrelid) AS definition
             FROM pg_index i
             JOIN pg_class ic ON ic.oid = i.indexrelid
             WHERE i.indrelid = ?
             ORDER BY i.indisprimary DESC, ic.relname",
            [$oid]
        );
    }

    // ------------------------------------------------------------------
    // HTML
    // ------------------------------------------------------------------
    private function render(string $title, ?string $client, string $schema, array $sections): string
    {
        $h = fn ($v) => e((string) $v);

        $html = '<html><head><meta charset="utf-8"><style>
            @page { margin: 28px 32px 40px 32px; }
            body { font-family: Helvetica, Arial, sans-serif; font-size: 9px; color: #222; }
            h1 { color: #1F3A5F; font-size: 18px; margin: 0 0 4px 0; }
            h2 { color: #1F3A5F; font-size: 11px; margin: 14px 0 4px 0; }
            .cover { text-align: center; padding-top: 170px; page-break-after: always; }
            .cover .t { font-size: 30px; color: #1F3A5F; font-weight: bold; margin-bottom: 14px; }
            .cover .s { font-size: 13px; color: #555; margin: 6px 0; }
            .toc { page-break-after: always; }
            .toc div { font-size: 11px; margin: 4px 0; }
            .section { page-break-after: always; }
            .section.last { page-break-after: auto; }
            .desc { color: #555; margin-bottom: 4px; }
            table { width: 100%; border-collapse: collapse; table-layout: fixed; }
            th { background: #1F3A5F; color: #fff; text-align: left; padding: 4px; font-size: 8.5px; }
            td { border: 1px solid #C9D2DE; padding: 3px 4px; vertical-align: top; word-wrap: break-word; font-size: 8.5px; }
            tr:nth-child(even) td { background: #EEF2F7; }
            .key { font-weight: bold; color: #1F3A5F; }
        </style></head><body>';

        // Cover
        $html .= '<div class="cover"><div class="t">'.$h($title).'</div>';
        if ($client) {
            $html .= '<div class="s">'.$h($client).'</div>';
        }
        $html .= '<div class="s">Schema: '.$h($schema).' &nbsp;|&nbsp; Tables: '.count($sections).'</div>';
        $html .= '<div class="s">Generated: '.now()->format('d F Y').'</div></div>';

        // Table of contents
        $html .= '<div class="toc"><h1>Table of Contents</h1>';
        foreach ($sections as $i => $s) {
            $html .= '<div>'.($i + 1).'. <b>'.$h($s['name']).'</b>'
                .($s['description'] ? ' &mdash; '.$h($s['description']) : '').'</div>';
        }
        $html .= '</div>';

        // Tables
        $last = count($sections) - 1;
        foreach ($sections as $i => $s) {
            $html .= '<div class="section'.($i === $last ? ' last' : '').'">';
            $html .= '<h1>'.($i + 1).'. '.$h($s['name']).'</h1>';
            if ($s['description']) {
                $html .= '<div class="desc">'.$h($s['description']).'</div>';
            }

            $html .= '<h2>Columns</h2><table>
                <colgroup><col style="width:4%"><col style="width:17%"><col style="width:17%"><col style="width:6%">
                <col style="width:8%"><col style="width:20%"><col style="width:28%"></colgroup>
                <tr><th>#</th><th>Column</th><th>Type</th><th>Key</th><th>Nullable</th><th>Default</th><th>Description</th></tr>';
            foreach ($s['columns'] as $n => $c) {
                $keys = array_filter([
                    in_array($c->name, $s['pks'], true) ? 'PK' : null,
                    in_array($c->name, $s['fks'], true) ? 'FK' : null,
                ]);
                $html .= '<tr><td>'.($n + 1).'</td><td>'.$h($c->name).'</td><td>'.$h($c->type)
                    .'</td><td class="key">'.implode(', ', $keys).'</td><td>'.($c->nullable ? 'Yes' : 'No')
                    .'</td><td>'.$h($c->default_value).'</td><td>'.$h($c->comment).'</td></tr>';
            }
            $html .= '</table>';

            if ($s['constraints']) {
                $html .= '<h2>Constraints</h2><table>
                    <colgroup><col style="width:25%"><col style="width:12%"><col style="width:63%"></colgroup>
                    <tr><th>Name</th><th>Type</th><th>Definition</th></tr>';
                foreach ($s['constraints'] as $c) {
                    $html .= '<tr><td>'.$h($c->name).'</td><td>'.$h($c->type).'</td><td>'.$h($c->definition).'</td></tr>';
                }
                $html .= '</table>';
            }

            if ($s['indexes']) {
                $html .= '<h2>Indexes</h2><table>
                    <colgroup><col style="width:25%"><col style="width:10%"><col style="width:65%"></colgroup>
                    <tr><th>Name</th><th>Kind</th><th>Definition</th></tr>';
                foreach ($s['indexes'] as $c) {
                    $html .= '<tr><td>'.$h($c->name).'</td><td>'.$h($c->kind).'</td><td>'.$h($c->definition).'</td></tr>';
                }
                $html .= '</table>';
            }

            $html .= '</div>';
        }

        return $html.'</body></html>';
    }
}
