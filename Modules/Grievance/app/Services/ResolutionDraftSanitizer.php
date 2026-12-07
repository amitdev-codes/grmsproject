<?php

namespace Modules\Grievance\Services;

class ResolutionDraftSanitizer
{
    public function sanitize(string $html): string
    {
        return strip_tags($html, '<p><br><strong><em><s><u><ul><ol><li><blockquote><h2><h3>');
    }
}
