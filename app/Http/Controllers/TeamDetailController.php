<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Role;
use App\Models\OfficeBranch;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class TeamDetailController extends Controller
{
    /**
     * Display a user's detail page.
     * Route: GET /users/user/detail?id={userId}
     */
    public function show(Request $request)
    {
        $request->validate(['id' => 'required|exists:users,id']);

        $user = User::with(['roles', 'officeBranch'])
            ->findOrFail($request->input('id'));

        $stats = $this->getApplicationStats($user->id);

        return Inertia::render('team/detailTeam/index', [
            'user'            => $this->formatUserData($user),
            'assignedClients' => $this->getAssignedClients($user->id),
            'appInProgress'   => $stats['in_progress'],
            'appCompleted'    => $stats['completed'],
            'roles'           => Role::select('role_id', 'role_name')->get(),
            'branches'        => OfficeBranch::select('office_branch_id', 'office_name')->get(),
        ]);
    }

    /**
     * Format user data for the frontend.
     */
    private function formatUserData(User $user): array
    {
        $roles = $user->roles->map(fn($role) => [
            'label' => $role->role_name,
            'color' => $this->getRoleColor($role->role_name),
        ]);

        return [
            'id'        => $user->id,
            'name'      => $user->name,
            'email'     => $user->email,
            'title'     => $user->title ?? 'Staff',
            'avatar'    => $user->avatar,
            'role_id'   => $user->roles->first()?->role_id,
            'branch_id' => $user->officeBranch?->office_branch_id,
            'status'    => $user->status ?? 'Active',
            'status_label' => [
                'label' => $user->status ?? 'Active',
                'color' => $this->getStatusColor($user->status ?? 'Active'),
            ],
            'roles'  => $roles,
            'branch' => [
                'label' => $user->officeBranch?->office_name ?? 'N/A',
                'color' => $this->getBranchColor($user->officeBranch?->office_name ?? ''),
            ],
            'joinedAt' => $user->created_at?->format('Y-m-d') ?? '-',
        ];
    }

    /**
     * Get assigned clients for the user.
     */
    private function getAssignedClients(int $userId)
    {
        return \App\Models\Client::with(['branch'])
            ->where('assignee_id', $userId)
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(fn($client) => [
                'id' => $client->client_id,
                'name' => $client->name ?? 'N/A',
                'email' => $client->email ?? 'N/A',
                'clientId' => $client->client_id ?? '-',
                'branch' => $client->branch?->office_name ?? 'N/A',
                'status' => $client->status ?? 'Active',
                'createdAt' => $client->created_at?->format('Y-m-d') ?? '-',
                'updatedAt' => $client->updated_at?->format('Y-m-d') ?? '-',    
            ]);
    }

    /**
     * Get application statistics for the user's clients.
     */
    private function getApplicationStats(int $userId): array
    {
        $clientIds = \App\Models\Client::where('assignee_id', $userId)->pluck('client_id');

        return [
            'in_progress' => \App\Models\Application::whereIn('client_id', $clientIds)
                ->where('status', 'in_progress')
                ->count(),
            'completed' => \App\Models\Application::whereIn('client_id', $clientIds)
                ->where('status', 'completed')
                ->count(),
        ];
    }

    // ── Colour helpers (kept in sync with UserTeamController) ─────────────────

    private function getRoleColor(string $roleName): string
    {
        return match (strtolower($roleName)) {
            'superadmin', 'super admin' => 'green',
            'admin', 'administrator' => 'red',
            'manager' => 'yellow',
            'staff' => 'blue',
            'editor' => 'purple',
            'viewer' => 'yellow',
            default => 'gray',
        };
    }

    private function getBranchColor(string $branchName): string
    {
        return match (strtolower($branchName)) {
            'head office' => 'orange',
            'home branch' => 'yellow',
            'nepalgunj' => 'green',
            'birgunj' => 'yellow',
            'pokhara' => 'gray',
            'kathmandu' => 'blue',
            default => 'gray',
        };
    }

    private function getStatusColor(string $status): string
    {
        return match (strtolower($status)) {
            'active' => 'green',
            'inactive' => 'red',
            'pending' => 'yellow',
            'expired' => 'red',
            default => 'gray',
        };
    }

    /**
     * Update the user's avatar.
     */
    public function updateAvatar(Request $request, User $user)
    {
        $request->validate([
            'avatar' => 'required|image|mimes:jpeg,png,jpg,svg|max:1024',
        ]);

        if ($request->hasFile('avatar')) {
            // Delete old avatar if it exists and is stored in public/avatars
            if ($user->avatar && str_contains($user->avatar, '/storage/avatars/')) {
                $oldPath = str_replace('/storage/', '', $user->avatar);
                if (Storage::disk('public')->exists($oldPath)) {
                    Storage::disk('public')->delete($oldPath);
                }
            }

            $path = $request->file('avatar')->store('avatars', 'public');
            $user->avatar = '/storage/' . $path;
            $user->save();
        }

        return redirect()->back()->with('success', 'Avatar updated successfully.');
    }
}
