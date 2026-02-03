<?php

namespace App\Http\Controllers;

use App\Models\OfficeBranch;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;

class OfficeBranchController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $branches = OfficeBranch::orderBy('created_at', 'desc')->get();
        
        return Inertia::render('company/index', [
            'branches' => $branches,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        try {
            // Log incoming request for debugging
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
                'contact_type' => 'nullable|string|max:100',
                'phone_number' => 'nullable|string|max:50',
                'is_prefered_number' => 'nullable|integer|in:0,1',
                'email_type' => 'nullable|string|max:100',
                'email_address' => 'nullable|email|max:255',
                'is_prefered_email' => 'nullable|integer|in:0,1',
                'files' => 'nullable|array',
                'files.*' => 'image|mimes:jpeg,png,jpg,gif|max:2048',
            ]);

            // Handle file upload
            if ($request->hasFile('files') && !empty($request->file('files'))) {
                $file = $request->file('files')[0];
                $path = $file->store('branch-logos', 'public');
                $validated['profile_url'] = Storage::url($path);
            }

            // Convert integer values to boolean for database
            $validated['is_active'] = isset($validated['is_active']) ? (bool)$validated['is_active'] : true;
            $validated['is_default'] = isset($validated['is_default']) ? (bool)$validated['is_default'] : false;
            $validated['is_prefered_number'] = isset($validated['is_prefered_number']) ? (bool)$validated['is_prefered_number'] : false;
            $validated['is_prefered_email'] = isset($validated['is_prefered_email']) ? (bool)$validated['is_prefered_email'] : false;

            // Remove files from validated data as it's not a database column
            unset($validated['files']);

            $branch = OfficeBranch::create($validated);

            Log::info('Branch created successfully', ['branch_id' => $branch->office_branch_id]);

            return redirect()->route('companys.index')->with('success', 'Branch created successfully');
        } catch (\Illuminate\Validation\ValidationException $e) {
            Log::error('Validation failed', ['errors' => $e->errors()]);
            return back()->withErrors($e->errors())->withInput();
        } catch (\Exception $e) {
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
                'contact_type' => 'nullable|string|max:100',
                'phone_number' => 'nullable|string|max:50',
                'is_prefered_number' => 'nullable|integer|in:0,1',
                'email_type' => 'nullable|string|max:100',
                'email_address' => 'nullable|email|max:255',
                'is_prefered_email' => 'nullable|integer|in:0,1',
                'files' => 'nullable|array',
                'files.*' => 'image|mimes:jpeg,png,jpg,gif|max:2048',
            ]);

            // Handle file upload
            if ($request->hasFile('files') && !empty($request->file('files'))) {
                // Delete old logo if exists
                if ($officeBranch->profile_url) {
                    $oldPath = str_replace('/storage/', '', $officeBranch->profile_url);
                    Storage::disk('public')->delete($oldPath);
                }

                $file = $request->file('files')[0];
                $path = $file->store('branch-logos', 'public');
                $validated['profile_url'] = Storage::url($path);
            }

            // Convert integer values to boolean for database
            $validated['is_active'] = isset($validated['is_active']) ? (bool)$validated['is_active'] : $officeBranch->is_active;
            $validated['is_default'] = isset($validated['is_default']) ? (bool)$validated['is_default'] : $officeBranch->is_default;
            $validated['is_prefered_number'] = isset($validated['is_prefered_number']) ? (bool)$validated['is_prefered_number'] : $officeBranch->is_prefered_number;
            $validated['is_prefered_email'] = isset($validated['is_prefered_email']) ? (bool)$validated['is_prefered_email'] : $officeBranch->is_prefered_email;

            // Remove files from validated data
            unset($validated['files']);

            $officeBranch->update($validated);

            Log::info('Branch updated successfully', ['branch_id' => $id]);

            return redirect()->route('companys.index')->with('success', 'Branch updated successfully');
        } catch (\Illuminate\Validation\ValidationException $e) {
            Log::error('Validation failed', ['errors' => $e->errors()]);
            return back()->withErrors($e->errors())->withInput();
        } catch (\Exception $e) {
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