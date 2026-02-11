<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Role;
use App\Models\OfficeBranch;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class UserTeamController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $users = User::with(['roles', 'officeBranch'])
            ->get()
            ->map(function ($user) {
                // Prepare roles array
                $roles = $user->roles->map(function ($role) {
                    return [
                        'label' => $role->role_name,
                        'color' => $this->getRoleColor($role->role_name),
                    ];
                });

                // Fallback if no roles (though seeder ensures there are some)
                if ($roles->isEmpty()) {
                    $roles = [[
                        'label' => 'No Role',
                        'color' => 'gray',
                    ]];
                }

                return [
                    'id' => $user->id,
                    'avatar' => $user->avatar, // Keep original avatar (Avatar1.svg or null)
                    'name' => $user->name,
                    'email' => $user->email,
                    'title' => $user->title ?? 'Staff',
                    'roles' => $roles, // Changed from 'role' to 'roles'
                    'branch' => [
                        'label' => $user->officeBranch->office_name ?? 'N/A',
                        'color' => $this->getBranchColor($user->officeBranch->office_name ?? ''),
                    ],
                    'status' => [
                        'label' => $user->status ?? 'Active',
                        'color' => $this->getStatusColor($user->status ?? 'Active'),
                    ],
                ];
            });

        $allRoles = Role::all()->map(function ($role) {
            return [
                'role_name' => $role->role_name,
                'color' => $this->getRoleColor($role->role_name),
                // ID might be needed for key or update, though we used role_name in frontend
                'id' => $role->role_id
            ];
        });

        $branches = OfficeBranch::all()->map(function ($branch) {
            return [
                'office_name' => $branch->office_name,
                'color' => $this->getBranchColor($branch->office_name),
                'id' => $branch->office_branch_id
            ];
        });

        return Inertia::render('team/user', [
            'users' => $users,
            'roles' => $allRoles,
            'branches' => $branches,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        \Illuminate\Support\Facades\Log::info('UserTeamController::store - Start', $request->all());

        // ---------------------------------------------------------
        // PERBAIKAN UTAMA: Handle Empty String
        // Jika frontend mengirim branch = "" (string kosong), ubah jadi null
        // agar validasi 'nullable' bekerja dan 'exists' dilewati.
        // ---------------------------------------------------------
        if ($request->has('branch') && trim($request->input('branch')) === '') {
            $request->merge(['branch' => null]);
        }

        // Lakukan validasi
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'title' => 'nullable|string|max:255',
            'role' => 'required|string|exists:roles,role_name', // Frontend mengirim nama Role
            'branch' => 'nullable|string|exists:office_branches,office_name', // Frontend mengirim nama Branch
            'status' => 'required|string',
        ]);

        \Illuminate\Support\Facades\Log::info('UserTeamController::store - Validation Passed', $validated);

        try {
            // Kita gunakan variabel untuk menangkap ID user baru agar bisa di-return nanti
            $newUserId = null;

            DB::transaction(function () use ($validated, &$newUserId) {
                // 1. Resolve Role (Wajib Ada)
                $role = Role::where('role_name', $validated['role'])->firstOrFail();
                \Illuminate\Support\Facades\Log::info('UserTeamController::store - Role Found', ['id' => $role->role_id, 'name' => $role->role_name]);

                // 2. Resolve Branch (Opsional / Safe Check)
                $branchId = null;
                if (!empty($validated['branch'])) {
                    $branch = OfficeBranch::where('office_name', $validated['branch'])->first();
                    if ($branch) {
                        $branchId = $branch->office_branch_id;
                        \Illuminate\Support\Facades\Log::info('UserTeamController::store - Branch Found', ['id' => $branchId, 'name' => $branch->office_name]);
                    } else {
                        // Seharusnya tidak masuk sini jika validasi lolos, tapi untuk jaga-jaga
                        \Illuminate\Support\Facades\Log::warning('UserTeamController::store - Branch Not Found logic error', ['branch_input' => $validated['branch']]);
                    }
                }

                // 3. Create User (Tabel Utama)
                $user = User::create([
                    'name' => $validated['name'],
                    'email' => $validated['email'],
                    'password' => Hash::make('password'), // Password default
                    'title' => $validated['title'] ?? null,
                    'status' => $validated['status'],
                    'avatar' => null,
                    'role_id' => $role->role_id, // Simpan ID Role ke tabel users
                    'office_branch_id' => $branchId, // Simpan ID Branch ke tabel users (bisa null)
                ]);

                $newUserId = $user->id; // Tangkap ID untuk redirect
                \Illuminate\Support\Facades\Log::info('UserTeamController::store - User Created', ['user_id' => $user->id]);

                // 4. Assign to User Teams (Tabel Pivot)
                // Pastikan konsistensi data antara tabel users dan pivot
                $user->roles()->attach($role->role_id, [
                    'office_branch_id' => $branchId
                ]);

                \Illuminate\Support\Facades\Log::info('UserTeamController::store - Pivot Attached');
            });

            // Hitung halaman terakhir agar user langsung melihat data yang baru diinput
            $totalUsers = User::count();
            $perPage = 8;
            $lastPage = ceil($totalUsers / $perPage);

            return redirect()
                ->route('users.index', ['page' => $lastPage])
                ->with('success', 'User invited successfully')
                ->with('new_user_id', $newUserId); // Kirim ID untuk highlight baris tabel

        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error('UserTeamController::store - Exception', ['message' => $e->getMessage(), 'trace' => $e->getTraceAsString()]);
            return redirect()->back()->with('error', 'Failed to invite user: ' . $e->getMessage())->withInput();
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, User $user)
    {
        $validated = $request->validate([
            'field' => 'required|in:role,branch,status',
            'value' => 'required|string',
        ]);

        $field = $validated['field'];
        $value = $validated['value'];

        DB::transaction(function () use ($user, $field, $value) {
            if ($field === 'role') {
                $role = Role::where('role_name', $value)->firstOrFail();

                // Sync role: detach all and attach new one to ensure single primary role
                // Maintain branch association from existing pivot or user default
                $currentBranchId = $user->office_branch_id;

                $user->roles()->sync([
                    $role->role_id => ['office_branch_id' => $currentBranchId]
                ]);

                // Backward compatibility
                $user->role_id = $role->role_id;
                $user->save();
            } elseif ($field === 'branch') {
                $branch = OfficeBranch::where('office_name', $value)->firstOrFail();

                // Update user main branch
                $user->office_branch_id = $branch->office_branch_id;
                $user->save();

                // Update all existing pivot records for this user to new branch
                foreach ($user->roles as $role) {
                    $user->roles()->updateExistingPivot($role->role_id, [
                        'office_branch_id' => $branch->office_branch_id
                    ]);
                }
            } elseif ($field === 'status') {
                $user->status = $value;
                $user->save();
            }
        });

        return redirect()->back()->with('success', 'User updated successfully');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        // Placeholder for future implementation
    }

    // Helpers (Private)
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
            'pending' => 'orange',
            default => 'gray',
        };
    }
}
