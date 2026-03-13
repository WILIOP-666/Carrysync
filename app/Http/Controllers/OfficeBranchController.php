<?php

namespace App\Http\Controllers;

use App\Models\OfficeBranch;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;

class OfficeBranchController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $branches = OfficeBranch::with(['phones', 'emails'])
            ->orderBy('created_at', 'desc')
            ->get();

        $user = auth()->user();
        $myBranch = $user && $user->office_branch_id
            ? OfficeBranch::with(['phones', 'emails'])->find($user->office_branch_id)
            : null;

        $headOfficeBranch = OfficeBranch::with(['phones', 'emails'])
            ->where('branch_type', 'head_office')
            ->first();

        return Inertia::render('company/index', [
            'branches' => $branches,
            'myBranch' => $myBranch,
            'headOfficeBranch' => $headOfficeBranch,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        try {
            Log::info('Creating new branch', $request->except(['files']));

            $validated = $request->validate([
                'office_name' => 'required|string|max:255',
                'website' => 'nullable|string|max:255',
                'branch_type' => 'required|in:head_office,branch_office',
                'registered_business_name' => 'nullable|string|max:255',
                'registration_number' => 'nullable|string|max:100',
                'is_active' => 'nullable|integer|in:0,1',
                'address_type' => 'nullable|string|max:100',
                'is_default' => 'nullable|integer|in:0,1',
                'address' => 'nullable|string|max:500',
                'country' => 'nullable|string|max:100',
                'state' => 'nullable|string|max:100',
                'city' => 'nullable|string|max:100',
                'zipcode' => 'nullable|string|max:20',
                // Legacy flat fields (backward compat)
                'contact_type' => 'nullable|string|max:100',
                'phone_number' => 'nullable|string|max:50',
                'is_prefered_number' => 'nullable|integer|in:0,1',
                'email_type' => 'nullable|string|max:100',
                'email_address' => 'nullable|email|max:255',
                'is_prefered_email' => 'nullable|integer|in:0,1',
                // New array fields
                'phones' => 'nullable|array',
                'phones.*.contact_type' => 'nullable|string|max:100',
                'phones.*.phone_code' => 'nullable|string|max:10',
                'phones.*.phone_number' => 'nullable|string|max:50',
                'phones.*.is_prefered' => 'nullable|boolean',
                'emails' => 'nullable|array',
                'emails.*.email_type' => 'nullable|string|max:100',
                'emails.*.email_address' => 'nullable|email|max:255',
                'emails.*.is_prefered' => 'nullable|boolean',
                'files' => 'nullable|array',
                'files.*' => 'image|mimes:jpeg,png,jpg,gif|max:2048',
            ]);

            // Check if head office already exists
            if (isset($validated['branch_type']) && $validated['branch_type'] === 'head_office') {
                $existingHeadOffice = OfficeBranch::where('branch_type', 'head_office')->exists();
                if ($existingHeadOffice) {
                    throw \Illuminate\Validation\ValidationException::withMessages([
                        'branch_type' => 'A Head Office already exists. There can only be one Head Office.',
                    ]);
                }
            }

            // Handle file upload
            if ($request->hasFile('files') && !empty($request->file('files'))) {
                $file = $request->file('files')[0];
                $path = $file->store('branch-logos', 'public');
                $validated['profile_url'] = Storage::disk('public')->url($path);
            }

            // Convert integer values to boolean for database   
            $validated['is_active'] = isset($validated['is_active']) ? (bool)$validated['is_active'] : true;
            $validated['is_default'] = isset($validated['is_default']) ? (bool)$validated['is_default'] : false;
            $validated['is_prefered_number'] = isset($validated['is_prefered_number']) ? (bool)$validated['is_prefered_number'] : false;
            $validated['is_prefered_email'] = isset($validated['is_prefered_email']) ? (bool)$validated['is_prefered_email'] : false;

            // Extract phones/emails arrays before creating branch
            $phonesData = $validated['phones'] ?? null;
            $emailsData = $validated['emails'] ?? null;
            unset($validated['phones'], $validated['emails'], $validated['files']);

            DB::beginTransaction();

            $branch = OfficeBranch::create($validated);

            // Save phones (prefer array, fallback to flat fields)
            if ($phonesData && count($phonesData) > 0) {
                foreach ($phonesData as $phone) {
                    if (!empty($phone['phone_number'])) {
                        $branch->phones()->create([
                            'contact_type' => $phone['contact_type'] ?? '',
                            'phone_code' => $phone['phone_code'] ?? '',
                            'phone_number' => $phone['phone_number'],
                            'is_prefered' => $phone['is_prefered'] ?? false,
                        ]);
                    }
                }
            }

            // Save emails (prefer array, fallback to flat fields)
            if ($emailsData && count($emailsData) > 0) {
                foreach ($emailsData as $email) {
                    if (!empty($email['email_address'])) {
                        $branch->emails()->create([
                            'email_type' => $email['email_type'] ?? '',
                            'email_address' => $email['email_address'],
                            'is_prefered' => $email['is_prefered'] ?? false,
                        ]);
                    }
                }
            }

            DB::commit();

            Log::info('Branch created successfully', ['branch_id' => $branch->office_branch_id]);

            return redirect()->route('companys.index')->with('success', 'Branch created successfully');
        } catch (\Illuminate\Validation\ValidationException $e) {
            DB::rollBack();
            Log::error('Validation failed', ['errors' => $e->errors()]);
            return back()->withErrors($e->errors())->withInput();
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error creating branch', ['error' => $e->getMessage()]);
            return back()->with('error', 'Failed to create branch: ' . $e->getMessage())->withInput();
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, $id)
    {
        try {
            $officeBranch = OfficeBranch::findOrFail($id);

            Log::info('Updating branch', ['branch_id' => $id, 'data' => $request->except(['files', '_method'])]);

            $validated = $request->validate([
                'office_name' => 'required|string|max:255',
                'website' => 'nullable|string|max:255',
                'branch_type' => 'required|in:head_office,branch_office',
                'registered_business_name' => 'nullable|string|max:255',
                'registration_number' => 'nullable|string|max:100',
                'is_active' => 'nullable|integer|in:0,1',
                'address_type' => 'nullable|string|max:100',
                'is_default' => 'nullable|integer|in:0,1',
                'address' => 'nullable|string|max:500',
                'country' => 'nullable|string|max:100',
                'state' => 'nullable|string|max:100',
                'city' => 'nullable|string|max:100',
                'zipcode' => 'nullable|string|max:20',
                // Legacy flat fields (backward compat)
                'contact_type' => 'nullable|string|max:100',
                'phone_number' => 'nullable|string|max:50',
                'is_prefered_number' => 'nullable|integer|in:0,1',
                'email_type' => 'nullable|string|max:100',
                'email_address' => 'nullable|email|max:255',
                'is_prefered_email' => 'nullable|integer|in:0,1',
                // New array fields
                'phones' => 'nullable|array',
                'phones.*.contact_type' => 'nullable|string|max:100',
                'phones.*.phone_code' => 'nullable|string|max:10',
                'phones.*.phone_number' => 'nullable|string|max:50',
                'phones.*.is_prefered' => 'nullable|boolean',
                'emails' => 'nullable|array',
                'emails.*.email_type' => 'nullable|string|max:100',
                'emails.*.email_address' => 'nullable|email|max:255',
                'emails.*.is_prefered' => 'nullable|boolean',
                'files' => 'nullable|array',
                'files.*' => 'image|mimes:jpeg,png,jpg,gif|max:2048',
            ]);

            // Check if head office already exists (and we are changing THIS branch to head office)
            if (isset($validated['branch_type']) && $validated['branch_type'] === 'head_office' && $officeBranch->branch_type !== 'head_office') {
                $existingHeadOffice = OfficeBranch::where('branch_type', 'head_office')->exists();
                if ($existingHeadOffice) {
                    throw \Illuminate\Validation\ValidationException::withMessages([
                        'branch_type' => 'A Head Office already exists. There can only be one Head Office.',
                    ]);
                }
            }

            // Handle file upload
            if ($request->hasFile('files') && !empty($request->file('files'))) {
                if ($officeBranch->profile_url) {
                    $oldPath = str_replace('/storage/', '', $officeBranch->profile_url);
                    Storage::disk('public')->delete($oldPath);
                }

                $file = $request->file('files')[0];
                $path = $file->store('branch-logos', 'public');
                $validated['profile_url'] = Storage::disk('public')->url($path);
            } elseif ($request->has('profile_url') && empty($request->input('profile_url'))) {
                if ($officeBranch->profile_url) {
                    $oldPath = str_replace('/storage/', '', $officeBranch->profile_url);
                    Storage::disk('public')->delete($oldPath);
                }
                $validated['profile_url'] = null;
            }

            // Convert integer values to boolean for database
            $validated['is_active'] = isset($validated['is_active']) ? (bool)$validated['is_active'] : $officeBranch->is_active;
            $validated['is_default'] = isset($validated['is_default']) ? (bool)$validated['is_default'] : $officeBranch->is_default;
            $validated['is_prefered_number'] = isset($validated['is_prefered_number']) ? (bool)$validated['is_prefered_number'] : $officeBranch->is_prefered_number;
            $validated['is_prefered_email'] = isset($validated['is_prefered_email']) ? (bool)$validated['is_prefered_email'] : $officeBranch->is_prefered_email;

            // Extract phones/emails arrays before updating branch
            $phonesData = $validated['phones'] ?? null;
            $emailsData = $validated['emails'] ?? null;
            unset($validated['phones'], $validated['emails'], $validated['files']);

            DB::beginTransaction();

            $officeBranch->update($validated);

            // Sync phones: delete old, insert new
            if ($phonesData !== null) {
                $officeBranch->phones()->delete();
                foreach ($phonesData as $phone) {
                    if (!empty($phone['phone_number'])) {
                        $officeBranch->phones()->create([
                            'contact_type' => $phone['contact_type'] ?? '',
                            'phone_code' => $phone['phone_code'] ?? '',
                            'phone_number' => $phone['phone_number'],
                            'is_prefered' => $phone['is_prefered'] ?? false,
                        ]);
                    }
                }
            }

            // Sync emails: delete old, insert new
            if ($emailsData !== null) {
                $officeBranch->emails()->delete();
                foreach ($emailsData as $email) {
                    if (!empty($email['email_address'])) {
                        $officeBranch->emails()->create([
                            'email_type' => $email['email_type'] ?? '',
                            'email_address' => $email['email_address'],
                            'is_prefered' => $email['is_prefered'] ?? false,
                        ]);
                    }
                }
            }

            DB::commit();

            Log::info('Branch updated successfully', ['branch_id' => $id]);

            return redirect()->route('companys.index')->with('success', 'Branch updated successfully');
        } catch (\Illuminate\Validation\ValidationException $e) {
            DB::rollBack();
            Log::error('Validation failed', ['errors' => $e->errors()]);
            return back()->withErrors($e->errors())->withInput();
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error updating branch', ['error' => $e->getMessage(), 'trace' => $e->getTraceAsString()]);
            return back()->with('error', 'Failed to update branch: ' . $e->getMessage())->withInput();
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        try {
            $officeBranch = OfficeBranch::findOrFail($id);
            
            // Delete logo if exists
            if ($officeBranch->profile_url) {
                $path = str_replace('/storage/', '', $officeBranch->profile_url);
                Storage::disk('public')->delete($path);
            }

            $officeBranch->delete();

            return redirect()->route('companys.index')->with('success', 'Branch deleted successfully');
        } catch (\Exception $e) {
            Log::error('Error deleting branch', ['error' => $e->getMessage()]);
            return back()->with('error', 'Failed to delete branch: ' . $e->getMessage());
        }
    }
}
