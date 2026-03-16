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
use Illuminate\Validation\ValidationException;

class UserTeamController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        // Lazy expiration check: Update Pending users older than 12 hours to Expired
        // This ensures the list is always up-to-date even if the scheduler isn't running
        User::where('status', 'Pending')
            ->where('created_at', '<', now()->subHours(12))
            ->update(['status' => 'Expired']);

        $users = User::with(['roles', 'officeBranch'])
            ->orderBy('id', 'desc')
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
                        'color' => $this->getBranchColor($user->officeBranch->office_name ?? 'N/A'),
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
                $branchName = 'N/A';
                if (!empty($validated['branch'])) {
                    $branch = OfficeBranch::where('office_name', $validated['branch'])->first();
                    if ($branch) {
                        $branchId = $branch->office_branch_id;
                        $branchName = $branch->office_name;
                        \Illuminate\Support\Facades\Log::info('UserTeamController::store - Branch Found', ['id' => $branchId, 'name' => $branch->office_name]);
                    } else {
                        // Seharusnya tidak masuk sini jika validasi lolos, tapi untuk jaga-jaga
                        \Illuminate\Support\Facades\Log::warning('UserTeamController::store - Branch Not Found logic error', ['branch_input' => $validated['branch']]);
                    }
                }

                // 3. Create User (Tabel Utama)
                // Force status 'Pending' for new invitations regardless of input (unless specified otherwise)
                // But let's respect input if they want to create an Active user directly? 
                // The plan says "Buat user dengan status 'Pending'". So we enforce it or ensure input is Pending.
                // However, the modal dropdown sends 'Pending' anyway.
                
                $user = User::create([
                    'name' => $validated['name'],
                    'email' => $validated['email'],
                    'password' => Hash::make('password'), // Password default
                    'title' => $validated['title'] ?? null,
                    'status' => 'Pending', // Force Pending for invitations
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

                // 5. Send Invitation Email
                $url = \Illuminate\Support\Facades\URL::temporarySignedRoute(
                    'invitation.accept', now()->addHours(12), ['user' => $user->id]
                );
                
                \Illuminate\Support\Facades\Mail::to($user->email)->send(
                    new \App\Mail\UserInvitation($user, $url, $role->role_name, $branchName)
                );
                
                \Illuminate\Support\Facades\Log::info('UserTeamController::store - Invitation Email Sent');
            });

            return redirect()->back()
                ->with('success', 'User invited successfully')
                ->with('new_user_id', $newUserId); // Kirim ID untuk highlight baris tabel

        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error('UserTeamController::store - Exception', ['message' => $e->getMessage(), 'trace' => $e->getTraceAsString()]);
            return redirect()->back()->with('error', 'Failed to invite user: ' . $e->getMessage())->withInput();
        }
    }

    /**
     * Resend invitation email to user
     */
    public function resendInvitation($id)
    {
        \Illuminate\Support\Facades\Log::info("ResendInvitation called for ID: {$id}");

        try {
            $user = User::with(['roles', 'officeBranch'])->findOrFail($id);
            \Illuminate\Support\Facades\Log::info("User found: {$user->email}, Status: {$user->status}");
            
            // Only allow resend for Pending or Expired users
            if (!in_array($user->status, ['Pending', 'Expired'])) {
                \Illuminate\Support\Facades\Log::warning("Resend failed: Invalid status {$user->status}");
                return redirect()->back()->with('error', 'Can only resend invitation for Pending or Expired users.');
            }

            // Update status to Pending if Expired
            if ($user->status === 'Expired') {
                $user->status = 'Pending';
                $user->created_at = now(); // Reset 12-hour expiration clock
                $user->save();
                \Illuminate\Support\Facades\Log::info("Status updated to Pending and timer reset.");
            } else {
                // Refresh their "cycle" for Pending users
                $user->created_at = now(); // Reset 12-hour expiration clock
                $user->save(); 
                \Illuminate\Support\Facades\Log::info("User touched (Pending) and timer reset.");
            }

            // Generate URL
            $url = \Illuminate\Support\Facades\URL::temporarySignedRoute(
                'invitation.accept', now()->addHours(12), ['user' => $user->id]
            );
            \Illuminate\Support\Facades\Log::info("URL generated: {$url}");

            // Prepare details
            $roleName = $user->roles->first()->role_name ?? 'N/A';
            $branchName = $user->officeBranch->office_name ?? 'N/A';

            // Send Email
            \Illuminate\Support\Facades\Mail::to($user->email)->send(
                new \App\Mail\UserInvitation($user, $url, $roleName, $branchName)
            );
            \Illuminate\Support\Facades\Log::info("Email queued/sent.");

            return redirect()->back()->with('success', 'Invitation resent successfully.');

        } catch (\Exception $e) {
             \Illuminate\Support\Facades\Log::error('UserTeamController::resendInvitation - Exception', ['message' => $e->getMessage(), 'trace' => $e->getTraceAsString()]);
            return redirect()->back()->with('error', 'Failed to resend invitation: ' . $e->getMessage());
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, User $user)
    {
        // ---------------------------------------------------------
        // Single-field Update Logic (e.g., from Dropdown Menu in Table)
        // ---------------------------------------------------------
        if ($request->has('field') && $request->has('value')) {
            $validated = $request->validate([
                'field' => 'required|in:role,branch,status',
                'value' => 'required|string',
                'assignee_id' => 'nullable|exists:users,id',
            ]);

            $field = $validated['field'];
            $value = $validated['value'];

            DB::transaction(function () use ($user, $field, $value, $request) {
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
                    if ($value === 'Inactive' && $request->has('assignee_id')) {
                        $assigneeId = $request->input('assignee_id');
                        
                        if ($assigneeId) {
                            $assignee = User::findOrFail($assigneeId);

                            if ($assignee->id === $user->id) {
                                throw ValidationException::withMessages([
                                    'assignee_id' => 'The deactivated user cannot be selected as the reassignment assignee.',
                                ]);
                            }

                            if (strtolower($assignee->status ?? 'Active') !== 'active') {
                                throw ValidationException::withMessages([
                                    'assignee_id' => 'Only active users can be selected as the reassignment assignee.',
                                ]);
                            }

                            if ($user->office_branch_id && $assignee->office_branch_id !== $user->office_branch_id) {
                                throw ValidationException::withMessages([
                                    'assignee_id' => 'The reassignment assignee must be from the same branch.',
                                ]);
                            }

                            // Reassign Clients
                            \App\Models\Client::where('assignee_id', $user->id)
                                ->update(['assignee_id' => $assigneeId]);

                            // Reassign Tasks
                            \App\Models\Task::where('assignee_id', $user->id)
                                ->update(['assignee_id' => $assigneeId]);
                                
                            \Illuminate\Support\Facades\Log::info("UserTeamController::update - Reassigned assets from User {$user->id} to User {$assigneeId}");
                        }
                    }

                    $user->status = $value;
                    $user->save();
                }
            });

            return redirect()->back()->with('success', 'User updated successfully');
        }

        // ---------------------------------------------------------
        // Full-record Update Logic (e.g., from Edit Modal)
        // ---------------------------------------------------------
        if ($request->has('branch') && trim($request->input('branch')) === '') {
            $request->merge(['branch' => null]);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email,' . $user->id,
            'title' => 'nullable|string|max:255',
            'role' => 'required|string|exists:roles,role_name',
            'branch' => 'nullable|string|exists:office_branches,office_name',
            'status' => 'required|string',
        ]);

        try {
            DB::transaction(function () use ($validated, $user) {
                // 1. Resolve Role
                $role = Role::where('role_name', $validated['role'])->firstOrFail();

                // 2. Resolve Branch
                $branchId = null;
                if (!empty($validated['branch'])) {
                    $branch = OfficeBranch::where('office_name', $validated['branch'])->first();
                    if ($branch) {
                        $branchId = $branch->office_branch_id;
                    }
                }

                // 3. Update User Data
                $user->name = $validated['name'];
                $user->email = $validated['email'];
                $user->title = $validated['title'] ?? null;
                $user->status = $validated['status'];
                $user->role_id = $role->role_id;
                $user->office_branch_id = $branchId;
                $user->save();

                // 4. Update Pivot Table
                $user->roles()->sync([
                    $role->role_id => ['office_branch_id' => $branchId]
                ]);
            });

            return redirect()->back()->with('success', 'User updated successfully');

        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error('UserTeamController::update(full) - Exception', ['message' => $e->getMessage()]);
            return redirect()->back()->with('error', 'Failed to update user: ' . $e->getMessage())->withInput();
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        try {
            $user = User::findOrFail($id);
            $user->delete();
            return redirect()->back()->with('success', 'User deleted successfully.');
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error("Failed to delete user ID {$id}: " . $e->getMessage());
            return redirect()->back()->with('error', 'Failed to delete user.');
        }
    }

    /**
     * Export users to CSV
     */
    public function export()
    {
        $fileName = 'users_export_' . date('Y-m-d_H-i-s') . '.csv';

        $users = User::with(['roles', 'officeBranch'])
            ->orderBy('id', 'desc')
            ->get();

        $headers = [
            "Content-type"        => "text/csv",
            "Content-Disposition" => "attachment; filename=$fileName",
            "Pragma"              => "no-cache",
            "Cache-Control"       => "must-revalidate, post-check=0, pre-check=0",
            "Expires"             => "0"
        ];

        $columns = array('Name', 'Email', 'Title', 'Role', 'Branch', 'Status', 'Joined Date');

        $callback = function () use ($users, $columns) {
            $file = fopen('php://output', 'w');
            fputcsv($file, $columns);

            foreach ($users as $user) {
                // Determine primary role
                $roleName = $user->roles->isNotEmpty() ? $user->roles->first()->role_name : 'No Role';
                
                // Determine branch
                $branchName = $user->officeBranch ? $user->officeBranch->office_name : 'N/A';

                $row['Name']        = $user->name;
                $row['Email']       = $user->email;
                $row['Title']       = $user->title;
                $row['Role']        = $roleName;
                $row['Branch']      = $branchName;
                $row['Status']      = $user->status;
                $row['Joined Date'] = $user->created_at->format('Y-m-d');

                fputcsv($file, array(
                    $row['Name'], 
                    $row['Email'], 
                    $row['Title'], 
                    $row['Role'], 
                    $row['Branch'], 
                    $row['Status'], 
                    $row['Joined Date']
                ));
            }

            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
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
            'all' => 'purple',
            default => 'gray',
        };
    }

    private function getStatusColor(string $status): string
    {
        return match (strtolower($status)) {
            'active' => 'green',
            'inactive' => 'red',
            'pending' => 'orange',
            'expired' => 'red',
            default => 'gray',
        };
    }
}
