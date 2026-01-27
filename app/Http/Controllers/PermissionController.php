<?php

namespace App\Http\Controllers;

use App\Models\Permission;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;

class PermissionController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        //
    }

    /**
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
        //
    }

    /**
     * Display the specified resource.
     */
    public function show(Permission $permission)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Permission $permission)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Permission $permission)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Permission $permission)
    {
        try {
            $rolesCount = $permission->roles()->count();
            
            if ($rolesCount > 0) {
                return redirect()->back()->withErrors([
                    'error' => "Cannot delete permission '{$permission->display_name}' as it is assigned to {$rolesCount} role(s). Please remove it from those roles first."
                ]);
            }

            $permission->delete();

            return redirect()->back()->with('success', 'Permission deleted successfully!');
        } catch (\Exception $e) {
            return redirect()->back()->withErrors([
                'error' => 'Failed to delete permission: ' . $e->getMessage()
            ]);
        }
    }

    /**
     * Delete all permissions in a resource/module
     */
    public function destroyByResource(Request $request)
    {
        $validated = $request->validate([
            'resource' => 'required|string',
        ]);

        DB::beginTransaction();
        try {
            $permissions = Permission::where('resource', $validated['resource'])->get();
            
            if ($permissions->isEmpty()) {
                return redirect()->back()->withErrors([
                    'error' => 'No permissions found for this resource.'
                ]);
            }

            $usedPermissions = [];
            foreach ($permissions as $permission) {
                if ($permission->roles()->count() > 0) {
                    $usedPermissions[] = $permission->display_name;
                }
            }

            if (!empty($usedPermissions)) {
                return redirect()->back()->withErrors([
                    'error' => "Cannot delete module '{$validated['resource']}' because the following permissions are in use: " . implode(', ', $usedPermissions) . ". Please remove them from roles first."
                ]);
            }

            Permission::where('resource', $validated['resource'])->delete();

            DB::commit();

            return redirect()->back()->with('success', "Module '{$validated['resource']}' and all its permissions deleted successfully!");
        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()->withErrors([
                'error' => 'Failed to delete module: ' . $e->getMessage()
            ]);
        }
    }
}
