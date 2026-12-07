<?php

namespace Modules\Setting\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Setting\Http\Requests\StoreContactMessageRequest;
use Modules\Setting\Http\Requests\UpdateContactMessageRequest;
use Modules\Setting\Models\ContactMessage;

class ContactMessageController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim($request->string('search')->toString());
        $filters = (array) $request->input('filters', []);
        $statuses = array_intersect(['new', 'read', 'responded'], (array) ($filters['status'] ?? []));
        $sort = $request->string('sort', 'created_at')->toString();
        $sort = in_array($sort, ['name', 'email', 'subject', 'status', 'created_at'], true)
            ? $sort
            : 'created_at';
        $direction = $request->string('order', 'desc')->toString();
        $direction = in_array($direction, ['asc', 'desc'], true) ? $direction : 'desc';

        $items = ContactMessage::query()
            ->when($search !== '', fn ($query) => $query->where(function ($query) use ($search) {
                $query->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('mobile', 'like', "%{$search}%")
                    ->orWhere('subject', 'like', "%{$search}%")
                    ->orWhere('message', 'like', "%{$search}%");
            }))
            ->when($statuses !== [], fn ($query) => $query->whereIn('status', $statuses))
            ->orderBy($sort, $direction)
            ->paginate(max(1, min($request->integer('per_page', 15), 100)))
            ->withQueryString();

        return Inertia::render('Setting::ContactMessages/Index', [
            'data' => $items->items(),
            'meta' => [
                'current_page' => $items->currentPage(),
                'last_page' => $items->lastPage(),
                'per_page' => $items->perPage(),
                'total' => $items->total(),
                'from' => $items->firstItem(),
                'to' => $items->lastItem(),
            ],
        ]);
    }

    public function show(ContactMessage $contactMessage): Response
    {
        return Inertia::render('Setting::ContactMessages/Show', [
            'contactMessage' => $contactMessage,
        ]);
    }

    public function edit(ContactMessage $contactMessage): Response
    {
        return Inertia::render('Setting::ContactMessages/Edit', [
            'contactMessage' => $contactMessage,
        ]);
    }

    public function update(UpdateContactMessageRequest $request, ContactMessage $contactMessage): RedirectResponse
    {
        $contactMessage->update($request->validated());

        return redirect()->route('contact-messages.show', $contactMessage)
            ->with('success', 'Contact message status updated.');
    }

    public function store(StoreContactMessageRequest $request): JsonResponse
    {
        ContactMessage::create([
            'is_anonymous' => (bool) $request->input('is_anonymous', false),
            'name' => $request->input('name'),
            'email' => $request->input('email'),
            'mobile' => $request->input('mobile'),
            'subject' => $request->input('subject'),
            'message' => $request->input('message'),
            'status' => 'new',
        ]);

        return response()->json([
            'message' => 'Thank you. Your message has been sent.',
        ], 201);
    }
}
