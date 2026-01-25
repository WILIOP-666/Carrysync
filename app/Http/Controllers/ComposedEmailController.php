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
}
