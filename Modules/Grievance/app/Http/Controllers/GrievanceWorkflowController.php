<?php

namespace Modules\Grievance\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Storage;
use Modules\Grievance\Http\Requests\SubmitGrievanceWorkflowActionRequest;
use Modules\Grievance\Models\Grievance;
use Modules\Grievance\Models\GrievanceWorkflowDocument;
use Modules\Grievance\Services\GrievanceWorkflowService;
use Symfony\Component\HttpFoundation\StreamedResponse;

class GrievanceWorkflowController extends Controller
{
    public function act(
        SubmitGrievanceWorkflowActionRequest $request,
        Grievance $grievance,
        GrievanceWorkflowService $workflow,
    ): RedirectResponse {
        $user = $request->user();
        if ($user->can('grievances.view_region') && $user->division_id !== null) {
            $sameRegion = (int) $grievance->division_id === (int) $user->division_id
                || $grievance->project()->where('division_id', $user->division_id)->exists();
            abort_unless($sameRegion, 403);
        }

        $workflow->act(
            $grievance,
            $user,
            $request->validated(),
            $request->file('documents', []),
            $request->file('acknowledgement_document'),
        );

        return back()->with('success', 'Workflow decision recorded.');
    }

    public function download(GrievanceWorkflowDocument $document): StreamedResponse
    {
        abort_unless(Storage::disk($document->disk)->exists($document->path), 404);

        return Storage::disk($document->disk)->response($document->path, $document->original_name, [
            'Content-Type' => $document->mime_type,
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'private, no-store',
        ]);
    }
}
