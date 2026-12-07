<?php

namespace Modules\Grievance\Http\Controllers;

use App\Http\Controllers\Controller;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Grievance\Http\Requests\StoreResolutionRequest;
use Modules\Grievance\Http\Requests\UpdateResolutionRequest;
use Modules\Grievance\Models\Grievance;
use Modules\Grievance\Models\Resolution;
use Modules\Grievance\Services\ResolutionDraftSanitizer;
use Modules\Grievance\Services\GrievanceWorkflowService;
use Modules\Grievance\Services\ResolutionService;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class ResolutionController extends Controller
{
    public function __construct(protected ResolutionService $resolutionService) {}

    public function index(Request $request): Response
    {
        return Inertia::render('Grievance::Resolutions/Index', [
            ...$this->resolutionService->table($request),
        ]);
    }

    public function create(Request $request): Response
    {
        return Inertia::render('Grievance::Resolutions/ResolutionForm', [
            ...$this->resolutionService->forCreate(),
            'lockedGrievanceId' => $request->integer('grievance_id') ?: null,
        ]);
    }

    public function edit(Resolution $resolution): Response
    {
        return Inertia::render('Grievance::Resolutions/ResolutionForm', $this->resolutionService->forEdit($resolution));
    }

    public function store(StoreResolutionRequest $request, GrievanceWorkflowService $workflow): RedirectResponse
    {
        $data = $request->validated();
        $grievance = Grievance::query()->findOrFail($data['grievance_id']);
        $workflow->act($grievance, $request->user(), [
            'decision' => 'approve',
            'resolution_html' => $data['resolution_text'],
            'document_type' => $data['document_type'],
        ]);

        return redirect()->route('grievances.edit', $grievance)->with('success', 'Resolution draft submitted for final approval.');
    }

    public function update(UpdateResolutionRequest $request, Resolution $resolution): RedirectResponse
    {
        $this->resolutionService->update(
            $resolution,
            $request->validated()
        );

        return redirect()->route('resolutions.index')->with('success', 'Resolution updated successfully.');
    }

    public function destroy(Resolution $resolution): RedirectResponse
    {
        $this->resolutionService->destroy($resolution);

        return back()->with('success', 'Resolution deleted successfully.');
    }

    public function bulkDestroy(Request $request): RedirectResponse
    {
        $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'integer|exists:resolutions,id',
        ]);

        $this->resolutionService->bulkDestroy($request->input('ids'));

        return back()->with('success', 'Selected Resolution deleted successfully.');
    }

    public function export(Request $request): BinaryFileResponse
    {
        return $this->resolutionService->export($request);
    }

    public function import(Request $request): RedirectResponse
    {
        $request->validate(['file' => 'required|file|mimes:xlsx,csv,xls']);

        $result = $this->resolutionService->import($request->file('file'));

        return back()
            ->with('success', "Imported {$result['created']} Resolution.")
            ->with('import_failures', $result['failures']);
    }

    public function print(Resolution $resolution)
    {
        $resolution->load(['grievance', 'proposedBy', 'approvedBy']);
        $resolutionText = app(ResolutionDraftSanitizer::class)
            ->sanitize($resolution->resolution_text);

        return Pdf::loadView('grievance::resolutions.print', compact('resolution', 'resolutionText'))
            ->download("resolution-{$resolution->id}.pdf");
    }
}
