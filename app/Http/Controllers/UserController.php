<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Role;
use App\Models\OfficeBranch;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;


class UserController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $users = User::with(['role', 'officeBranch'])
            ->get()
            ->map(function ($user) {
                return [
                    'id' => $user->id,
                    'avatar' => $user->avatar ?? '/assets/Avatar1.svg',
                    'name' => $user->name,
                    'email' => $user->email,
                    'title' => $user->title ?? 'Staff',
                    'role' => [
                        'label' => $user->role->role_name ?? 'N/A',
                        'color' => $this->getRoleColor($user->role->role_name ?? ''),
                    ],
                    'branch' => [
                        'label' => $user->officeBranch->branch_name ?? 'N/A',
                        'color' => 'blue',
                    ],
                    'status' => [
                        'label' => $user->status ?? 'Active',
                        'color' => $this->getStatusColor($user->status ?? 'Active'),
                    ],
                    'created_at' => $user->created_at,
                ];
            });

        $roles = Role::all();
        $branches = OfficeBranch::all();

        return Inertia::render('team/user', [
            'users' => $users,
            'roles' => $roles,
            'branches' => $branches,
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
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:8',
            'role_id' => 'required|exists:roles,role_id',
            'office_branch_id' => 'nullable|exists:office_branches,office_branch_id',
            'title' => 'nullable|string|max:255',
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role_id' => $validated['role_id'],
            'office_branch_id' => $validated['office_branch_id'] ?? null,
            'title' => $validated['title'] ?? null,
        ]);

        return redirect()->back()->with('success', 'User created successfully');
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, User $user)
    {
        $validated = $request->validate([
            'name'             => 'required|string|max:255',
            'email'            => 'required|email|unique:users,email,' . $user->id,
            'password'         => 'nullable|string|min:8',
            'role_id'          => 'required|exists:roles,role_id',
            'office_branch_id' => 'nullable|exists:office_branches,office_branch_id',
            'title'            => 'nullable|string|max:255',
            'status'           => 'nullable|in:Active,Inactive',
        ]);

        $updateData = [
            'name'             => $validated['name'],
            'email'            => $validated['email'],
            'role_id'          => $validated['role_id'],
            'office_branch_id' => $validated['office_branch_id'] ?? null,
            'title'            => $validated['title'] ?? null,
            'status'           => $validated['status'] ?? null,
        ];

        if (!empty($validated['password'])) {
            $updateData['password'] = Hash::make($validated['password']);
        }

        $user->update($updateData);

        return redirect()->back()->with('success', 'User updated successfully');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(User $user)
    {
        $user->delete();
        return redirect()->back()->with('success', 'User deleted successfully');
    }

    /**
     * Reset the user's password.
     */
    public function resetPassword(Request $request, User $user)
    {
        $validated = $request->validate([
            'new_password' => 'required|string|min:8|confirmed',
            'new_password_confirmation' => 'required|string|min:8',
        ]);

        $user->forceFill([
            'password' => Hash::make($validated['new_password']),
        ])->save();

        Log::info("Admin reset password for user ID {$user->id}");

        return redirect()->back()->with('success', 'Password has been reset.');
    }

    /**
     * Helper: Get role color
     */
    private function getRoleColor(string $roleName): string
    {
        return match(strtolower($roleName)) {
            'superadmin', 'super admin' => 'green',
            'admin', 'administrator' => 'red',
            'manager' => 'yellow',
            'staff' => 'blue',
            'editor' => 'purple',
            default => 'gray',
        };
    }

    /**
     * Helper: Get status color
     */
    private function getStatusColor(string $status): string
    {
        return match(strtolower($status)) {
            'active' => 'green',
            'inactive' => 'red',
            'pending' => 'orange',
            default => 'gray',
        };
    }
}
