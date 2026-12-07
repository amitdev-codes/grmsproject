<?php

namespace Modules\Grievance\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Grievance\Datatable\GrievanceWorkflowStepDataTable;
use Modules\Grievance\Http\Requests\StoreGrievanceWorkflowStepRequest;
use Modules\Grievance\Http\Requests\UpdateGrievanceWorkflowStepRequest;
use Modules\Grievance\Models\GrievanceWorkflowStep;
use Spatie\Permission\Models\Role;

class GrievanceWorkflowStepController extends Controller
{
    public function __construct(protected GrievanceWorkflowStepDataTable $dataTable) {}

    public function index(Request $request): Response
    {
        return Inertia::render('Grievance::GrievanceWorkflowSteps/Index', [
            ...$this->dataTable->toArray($request),
            'workflowSteps' => GrievanceWorkflowStep::query()
                ->where('workflow_key', 'default')
                ->with('approverUser:id,name')
                ->orderBy('step_number')
                ->get(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Grievance::GrievanceWorkflowSteps/GrievanceWorkflowStepForm', [
            'workflowStep' => null,
            ...$this->formOptions(),
        ]);
    }

    public function edit(GrievanceWorkflowStep $grievanceWorkflowStep): Response
    {
        abort_unless($grievanceWorkflowStep->workflow_key === 'default', 404);

        return Inertia::render('Grievance::GrievanceWorkflowSteps/GrievanceWorkflowStepForm', [
            'workflowStep' => $grievanceWorkflowStep,
            ...$this->formOptions(),
        ]);
    }

    public function store(StoreGrievanceWorkflowStepRequest $request): RedirectResponse
    {
        $data = [...$request->validated(), 'workflow_key' => 'default'];
        DB::transaction(function () use ($data): void {
            $lastStep = GrievanceWorkflowStep::query()
                ->where('workflow_key', 'default')
                ->where('is_active', true)
                ->orderByDesc('step_number')
                ->first();
            $appendingAfterFinal = $lastStep
                && $data['step_number'] > $lastStep->step_number
                && $lastStep->approval_action === 'resolve';

            if ($appendingAfterFinal) {
                $lastStep->update([
                    'action_type' => $lastStep->action_type === 'final_approval' ? 'review' : $lastStep->action_type,
                    'approval_action' => 'advance',
                    'is_final_approval' => false,
                ]);
                if ($data['action_type'] !== 'final_approval') {
                    $data['approval_action'] = 'resolve';
                }
            }

            $inactiveStep = GrievanceWorkflowStep::query()
                ->where('workflow_key', 'default')
                ->where('step_number', $data['step_number'])
                ->where('is_active', false)
                ->first();

            if ($inactiveStep) {
                $inactiveStep->update($data);
            } else {
                GrievanceWorkflowStep::create($data);
            }
        });

        return redirect()->route('grievance-workflow-steps.index')->with('success', 'Workflow step created successfully.');
    }

    public function update(UpdateGrievanceWorkflowStepRequest $request, GrievanceWorkflowStep $grievanceWorkflowStep): RedirectResponse
    {
        abort_unless($grievanceWorkflowStep->workflow_key === 'default', 404);
        $grievanceWorkflowStep->update($request->validated());

        return redirect()->route('grievance-workflow-steps.index')->with('success', 'Workflow step updated successfully.');
    }

    public function destroy(GrievanceWorkflowStep $grievanceWorkflowStep): RedirectResponse
    {
        abort_unless($grievanceWorkflowStep->workflow_key === 'default', 404);

        $isReturnTarget = GrievanceWorkflowStep::query()
            ->where('workflow_key', 'default')
            ->where(function ($query) use ($grievanceWorkflowStep): void {
                $query
                    ->where(function ($query) use ($grievanceWorkflowStep): void {
                        $query
                            ->where('rejection_action', 'return_to_step')
                            ->where('rejection_target_step', $grievanceWorkflowStep->step_number);
                    })
                    ->orWhere('approval_target_step', $grievanceWorkflowStep->step_number);
            })
            ->exists();

        if ($isReturnTarget) {
            return back()->withErrors([
                'workflowStep' => 'This level is a workflow destination. Update the steps that route to it before deleting it.',
            ]);
        }

        $wasFinalLevel = $grievanceWorkflowStep->approval_action === 'resolve';
        $grievanceWorkflowStep->delete();

        if ($wasFinalLevel) {
            $lastRemaining = GrievanceWorkflowStep::query()
                ->where('workflow_key', 'default')
                ->where('is_active', true)
                ->orderByDesc('step_number')
                ->first();

            if ($lastRemaining && $lastRemaining->action_type !== 'final_approval') {
                $lastRemaining->update(['approval_action' => 'resolve']);
            }
        }

        return back()->with('success', 'Workflow step deleted successfully.');
    }

    private function formOptions(): array
    {
        return [
            'roles' => Role::query()->where('guard_name', 'web')->orderBy('name')->get(['name'])->map(
                fn (Role $role) => ['value' => $role->name, 'label' => $role->name],
            )->values(),
            'users' => User::query()->orderBy('first_name')->get(['id', 'first_name', 'middle_name', 'last_name'])->map(
                fn ($user) => ['value' => (string) $user->id, 'label' => $user->name],
            )->values(),
            'workflowTargetSteps' => GrievanceWorkflowStep::query()
                ->where('workflow_key', 'default')
                ->where('is_active', true)
                ->orderBy('step_number')
                ->pluck('step_number')
                ->all(),
        ];
    }
}
