<?php

namespace App\Http\Controllers;

use App\Models\ManageEmail;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ComposedEmailController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $emails = ManageEmail::query()
            ->orderBy('created_at', 'desc')
            ->get();

        $accounts = $emails->map(function ($email) {
            return [
                'id' => $email->id,
                'name' => $email->display_name ?? $email->email_id,
                'location' => '-',
                'email' => $email->email_id,
                'phone' => '-',
                'status' => $email->is_active ? 'active' : 'inactive',
                'emailSignature' => $email->email_signature ?? '',
                'sharedUsers' => collect($email->shared_users ?? [])
                    ->map(fn ($user) => [
                        'id' => $user['id'] ?? null,
                        'name' => $user['name'] ?? '',
                        'avatar' => $user['avatar'] ?? null,
                    ])
                    ->filter(fn ($user) => !empty($user['id']) && !empty($user['name']))
                    ->values(),
                'tags' => [],
            ];
        });

        $availableUsers = User::query()
            ->select('id', 'name')
            ->orderBy('name')
            ->get()
            ->map(fn ($user) => [
                'id' => $user->id,
                'name' => $user->name,
            ]);

        return inertia::render('email/index', [
            'accounts' => $accounts,
            'availableUsers' => $availableUsers,
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'emailId' => ['required', 'email', 'max:255'],
            'displayName' => ['nullable', 'string', 'max:255'],
            'enableEmailStatus' => ['nullable', 'boolean'],
            'incomingEmailsRule' => ['nullable', 'in:all,nipuna'],
            'selectedUsers' => ['nullable', 'array'],
            'selectedUsers.*.id' => ['required_with:selectedUsers', 'integer'],
            'selectedUsers.*.name' => ['required_with:selectedUsers', 'string'],
            'emailSignature' => ['nullable', 'string'],
        ]);

        ManageEmail::create([
            'email_id' => $validated['emailId'],
            'display_name' => $validated['displayName'] ?? null,
            'incoming_rule' => $validated['incomingEmailsRule'] ?? 'all',
            'shared_users' => $validated['selectedUsers'] ?? [],
            'email_signature' => $validated['emailSignature'] ?? '',
            'is_active' => (bool) ($validated['enableEmailStatus'] ?? false),
            'created_by' => $request->user()->id,
        ]);

        return back();
    }

    /**
     * Display the specified resource.
     */
    public function show(ComposedEmail $composedEmail)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(ComposedEmail $composedEmail)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, ManageEmail $manageEmail)
    {
        $validated = $request->validate([
            'emailId' => ['required', 'email', 'max:255'],
            'displayName' => ['nullable', 'string', 'max:255'],
            'enableEmailStatus' => ['nullable', 'boolean'],
            'incomingEmailsRule' => ['nullable', 'in:all,nipuna'],
            'selectedUsers' => ['nullable', 'array'],
            'selectedUsers.*.id' => ['required_with:selectedUsers', 'integer'],
            'selectedUsers.*.name' => ['required_with:selectedUsers', 'string'],
            'emailSignature' => ['nullable', 'string'],
        ]);

        $manageEmail->update([
            'email_id' => $validated['emailId'],
            'display_name' => $validated['displayName'] ?? $manageEmail->display_name,
            'incoming_rule' => $validated['incomingEmailsRule'] ?? 'all',
            'shared_users' => $validated['selectedUsers'] ?? [],
            'email_signature' => $validated['emailSignature'] ?? '',
            'is_active' => (bool) ($validated['enableEmailStatus'] ?? false),
        ]);

        return back();
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(ManageEmail $manageEmail)
    {
        $manageEmail->delete();

        return back();
    }

    public function toggleStatus(ManageEmail $manageEmail)
    {
        $manageEmail->update([
            'is_active' => !$manageEmail->is_active,
        ]);

        return back();
    }

    public function searchContacts(Request $request)
    {
        $search = $request->query('q', '');

        // 1. Users (Internal Team)
        $usersQuery = \App\Models\User::query()
            ->where('id', '!=', auth()->id());
        
        if (!empty($search)) {
            $usersQuery->where(function($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }
        $users = $usersQuery->limit(20)
            ->get()
            ->map(fn($item) => [
                'id' => 'user_' . $item->id,
                'name' => $item->name,
                'email' => $item->email,
                'type' => 'Internal Team'
            ]);

        // 2. Clients
        $clientsQuery = \App\Models\Client::query();
        if (!empty($search)) {
            $clientsQuery->where(function($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }
        $clients = $clientsQuery->limit(20)
            ->get()
            ->map(fn($item) => [
                'id' => 'client_' . $item->client_id,
                'name' => $item->name,
                'email' => $item->email,
                'type' => $item->status === 'Prospect' ? 'Prospect' : 'Client'
            ]);

        // 3. Partner Branches
        $partnersQuery = \App\Models\PartnerBranch::query();
        if (!empty($search)) {
            $partnersQuery->where(function($q) use ($search) {
                $q->where('branch_name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }
        $partners = $partnersQuery->limit(20)
            ->get()
            ->map(fn($item) => [
                'id' => 'partner_' . $item->partner_branch_id,
                'name' => $item->branch_name,
                'email' => $item->email,
                'type' => "Partner's Branch"
            ]);

        // Combine and sort alphabetically by name
        $combined = $users->concat($clients)->concat($partners);
        
        return response()->json(
            $combined->sortBy('name', SORT_NATURAL | SORT_FLAG_CASE)->values()->all()
        );
    }
}
