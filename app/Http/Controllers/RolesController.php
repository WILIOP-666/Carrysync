<?php

namespace App\Http\Controllers;

use App\Models\Role;
use App\Models\Permission;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Support\Facades\DB;

class RolesController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(): Response
    {
        $roles = Role::withCount('permissions')
            ->with('permissions:id,permission_name,resource,action,display_name')
            ->orderBy('created_at', 'desc') // Sort by newest created role first
            ->get()
            ->map(function ($role) {
                return [
                    'id' => $role->role_id,
                    'name' => $role->role_name,
                    'desc' => $role->description,
                    'count' => $role->permissions_count,
                    'created_at' => $role->created_at,
                    'permissions' => $role->permissions->map(fn($p) => [
                        'id' => $p->id,
                        'name' => $p->permission_name,
                        'resource' => $p->resource,
                        'action' => $p->action,
                        'display_name' => $p->display_name,
                    ]),
                ];
            });

        // Get all available permissions grouped by resource
        $allPermissions = Permission::all()->map(fn($p) => [
            'id' => $p->id,
            'name' => $p->permission_name,
            'resource' => $p->resource,
            'action' => $p->action,
            'display_name' => $p->display_name,
        ]);

        $branches = \App\Models\OfficeBranch::all();

        return Inertia::render('team/role/index', [
            'roles' => $roles,
            'allPermissions' => $allPermissions,
            'branches' => $branches,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'role_name' => 'required|string|max:255|unique:roles,role_name',
            'description' => 'nullable|string|max:300',
            'permissions' => 'nullable|array',
            'permissions.*' => 'exists:permissions,id',
            'new_permissions' => 'nullable|array',
            'new_permissions.*.permission_name' => 'required|string',
            'new_permissions.*.resource' => 'required|string',
            'new_permissions.*.action' => 'required|in:create,read,update,delete',
            'new_permissions.*.display_name' => 'required|string',
        ]);

        if (empty($validated['permissions']) && empty($validated['new_permissions'])) {
            return redirect()->back()->withErrors([
                'permissions' => 'Please select at least one permission or create a new one.'
            ]);
        }

        DB::beginTransaction();
        try {
            $role = Role::create([
                'role_name' => $validated['role_name'],
                'description' => $validated['description'],
            ]);

            // Create new permissions if any
            $newPermissionIds = [];
            if (!empty($validated['new_permissions'])) {
                foreach ($validated['new_permissions'] as $newPerm) {
                    $permission = Permission::firstOrCreate(
                        [
                            'permission_name' => $newPerm['permission_name'],
                        ],
                        [
                            'resource' => $newPerm['resource'],
                            'action' => $newPerm['action'],
                            'display_name' => $newPerm['display_name'],
                            'description' => $newPerm['description'] ?? null,
                        ]
                    );
                    $newPermissionIds[] = $permission->id;
                }
            }

            // Attach all permissions (existing + new)
            $existingPermissionIds = $validated['permissions'] ?? [];
            $allPermissionIds = array_merge(
                $existingPermissionIds, 
                $newPermissionIds
            );

            if (!empty($allPermissionIds)) {
                $role->permissions()->attach($allPermissionIds);
            }

            DB::commit();

            return redirect()->back()->with('success', 'Role created successfully!');
        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()->withErrors(['error' => 'Failed to create role: ' . $e->getMessage()]);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Role $role)
    {
        $validated = $request->validate([
            'role_name' => 'required|string|max:255|unique:roles,role_name,' . $role->role_id . ',role_id',
            'description' => 'nullable|string|max:300',
            'permissions' => 'nullable|array',
            'permissions.*' => 'exists:permissions,id',
            'new_permissions' => 'nullable|array',
            'new_permissions.*.permission_name' => 'required|string',
            'new_permissions.*.resource' => 'required|string',
            'new_permissions.*.action' => 'required|in:create,read,update,delete',
            'new_permissions.*.display_name' => 'required|string',
        ]);
        
        if (empty($validated['permissions']) && empty($validated['new_permissions'])) {
            return redirect()->back()->withErrors([
                'permissions' => 'Please select at least one permission or create a new one.'
            ]);
        }

        DB::beginTransaction();
        try {
            $role->update([
                'role_name' => $validated['role_name'],
                'description' => $validated['description'],
            ]);

            // Create new permissions if any
            $newPermissionIds = [];
            if (!empty($validated['new_permissions'])) {
                foreach ($validated['new_permissions'] as $newPerm) {
                    $permission = Permission::firstOrCreate(
                        [
                            'permission_name' => $newPerm['permission_name'],
                        ],
                        [
                            'resource' => $newPerm['resource'],
                            'action' => $newPerm['action'],
                            'display_name' => $newPerm['display_name'],
                            'description' => $newPerm['description'] ?? null,
                        ]
                    );
                    $newPermissionIds[] = $permission->id;
                }
            }

            // Sync all permissions (existing + new)\
            $existingPermissionIds = $validated['permissions'] ?? [];
            $allPermissionIds = array_merge(
                $existingPermissionIds, 
                $newPermissionIds
            );
            $role->permissions()->sync($allPermissionIds);

            DB::commit();

            return redirect()->back()->with('success', 'Role updated successfully!');
        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()->withErrors(['error' => 'Failed to update role: ' . $e->getMessage()]);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Role $role)
    {
        try {
            // Check if role has users
            if ($role->users()->count() > 0) {
                return redirect()->back()->with(
                    'error',
                    $this->buildBlockedRolesMessage([$role->role_name])
                );
            }

            $role->permissions()->detach(); // Remove all permission relationships
            $role->delete();

            return redirect()->back()->with(
                'success',
                $this->buildDeletedRolesMessage([$role->role_name])
            );
        } catch (\Exception $e) {
            return redirect()->back()->with('error', 'Failed to delete role: ' . $e->getMessage());
        }
    }

    /**
     * Remove multiple resources from storage.
     */
    public function bulkDestroy(Request $request)
    {
        $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'exists:roles,role_id',
        ]);

        DB::beginTransaction();
        try {
            $ids = $request->ids;

            $roles = Role::whereIn('role_id', $ids)
                ->withCount('users')
                ->get(['role_id', 'role_name']);

            $rolesToDelete = $roles->where('users_count', 0);
            $rolesWithUsers = $roles->where('users_count', '>', 0);

            if ($rolesToDelete->isNotEmpty()) {
                $roleIdsToDelete = $rolesToDelete->pluck('role_id');

                DB::table('role_permission')->whereIn('role_id', $roleIdsToDelete)->delete();
                Role::whereIn('role_id', $roleIdsToDelete)->delete();
            }

            DB::commit();

            $deletedRoleNames = $rolesToDelete->pluck('role_name')->all();
            $blockedRoleNames = $rolesWithUsers->pluck('role_name')->all();

            if (!empty($deletedRoleNames) && empty($blockedRoleNames)) {
                return redirect()->back()->with(
                    'success',
                    $this->buildDeletedRolesMessage($deletedRoleNames)
                );
            }

            if (empty($deletedRoleNames) && !empty($blockedRoleNames)) {
                return redirect()->back()->with(
                    'error',
                    $this->buildBlockedRolesMessage($blockedRoleNames)
                );
            }

            return redirect()->back()->with(
                'error',
                $this->buildDeletedRolesMessage($deletedRoleNames) . ' ' . $this->buildBlockedRolesMessage($blockedRoleNames)
            );
        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()->with('error', 'Failed to delete roles: ' . $e->getMessage());
        }
    }

    private function buildDeletedRolesMessage(array $roleNames): string
    {
        $label = count($roleNames) === 1 ? 'Role' : 'Roles';

        return sprintf(
            '%s %s deleted successfully!',
            $label,
            $this->formatRoleNames($roleNames)
        );
    }

    private function buildBlockedRolesMessage(array $roleNames): string
    {
        $label = count($roleNames) === 1 ? 'role' : 'roles';
        $verb = count($roleNames) === 1 ? 'is' : 'are';

        return sprintf(
            'Cannot delete %s %s that %s assigned to users. Please delete the users first.',
            $label,
            $this->formatRoleNames($roleNames),
            $verb
        );
    }

    private function formatRoleNames(array $roleNames): string
    {
        return collect($roleNames)
            ->filter()
            ->map(fn (string $name) => "\"{$name}\"")
            ->implode(', ');
    }
}
