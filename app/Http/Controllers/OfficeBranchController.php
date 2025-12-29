<?php

namespace App\Http\Controllers;

use App\Models\OfficeBranch;
use Illuminate\Http\Request;
use Inertia\Inertia;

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
     * Show the form for creating a new resource.
     */
    public function create()
    {
        
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'office_name' => 'required|string|max:255',
            'website' => 'nullable|url|max:255',
            'branch_type' => 'required|in:head_office,branch_office',
            'registered_business_name' => 'nullable|string|max:255',
            'registration_number' => 'nullable|string|max:100',
            'is_active' => 'boolean',
            'profile_url' => 'nullable|url|max:500',
            'address_type' => 'nullable|string|max:100',
            'is_default' => 'boolean',
            'address' => 'nullable|string|max:500',
            'country' => 'nullable|string|max:100',
            'state' => 'nullable|string|max:100',
            'city' => 'nullable|string|max:100',
            'zipcode' => 'nullable|string|max:20',
            'contact_type' => 'nullable|string|max:100',
            'phone_number' => 'nullable|string|max:50',
            'is_prefered_number' => 'boolean',
            'email_type' => 'nullable|string|max:100',
            'email_address' => 'nullable|email|max:255',
            'is_prefered_email' => 'boolean',
        ]);

        $branch = OfficeBranch::create($validated);

        return redirect()->route('companys.index')->with('success', 'Branch created successfully');
    }

    /**
     * Display the specified resource.
     */
    public function show(OfficeBranch $officeBranch)
    {

    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(OfficeBranch $officeBranch)
    {

    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, OfficeBranch $officeBranch)
    {
        $validated = $request->validate([
            'office_name' => 'required|string|max:255',
            'website' => 'nullable|url|max:255',
            'branch_type' => 'required|in:head_office,branch_office',
            'registered_business_name' => 'nullable|string|max:255',
            'registration_number' => 'nullable|string|max:100',
            'is_active' => 'boolean',
            'profile_url' => 'nullable|url|max:500',
            'address_type' => 'nullable|string|max:100',
            'is_default' => 'boolean',
            'address' => 'nullable|string|max:500',
            'country' => 'nullable|string|max:100',
            'state' => 'nullable|string|max:100',
            'city' => 'nullable|string|max:100',
            'zipcode' => 'nullable|string|max:20',
            'contact_type' => 'nullable|string|max:100',
            'phone_number' => 'nullable|string|max:50',
            'is_prefered_number' => 'boolean',
            'email_type' => 'nullable|string|max:100',
            'email_address' => 'nullable|email|max:255',
            'is_prefered_email' => 'boolean',
        ]);

        $officeBranch->update($validated);

        return redirect()->route('companys.index')->with('success', 'Branch updated successfully');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(OfficeBranch $officeBranch)
    {
        $officeBranch->delete();

        return redirect()->route('companys.index')->with('success', 'Branch deleted successfully');
    }
}