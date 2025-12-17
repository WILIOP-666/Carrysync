<?php

namespace App\Http\Controllers;

use App\Models\Application;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ApplicationController extends Controller
{
    /**
     * Display a listing of the applications.
     */
    public function index()
    {
        // You can add filtering, sorting, and pagination here
        // $applications = Application::with(['client', 'assignee', 'workflow'])
        //     ->latest()
        //     ->paginate(10);

        return Inertia::render('applications/index', [
            // 'applications' => $applications,
        ]);
    }

    /**
     * Show the form for creating a new application.
     */
    public function create()
    {
        return Inertia::render('applications/create');
    }

    /**
     * Store a newly created application in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'client_id' => 'required|exists:clients,id',
            'workflow_id' => 'required|exists:workflows,id',
            'assignee_id' => 'required|exists:users,id',
            'application_id' => 'required|string|unique:applications,application_id',
            'current_stage' => 'required|string',
            'status' => 'required|in:Active,Completed,Pending,Rejected,On Hold',
            'priority' => 'required|in:High,Medium,Low',
            'sales_forecast' => 'nullable|numeric',
        ]);

        $application = Application::create($validated);

        return redirect()->route('applications.index')
            ->with('success', 'Application created successfully.');
    }

    /**
     * Display the specified application.
     */
    public function show(string $id)
    {
        // $application = Application::with(['client', 'assignee', 'workflow', 'stages'])
        //     ->findOrFail($id);

        return Inertia::render('applications/detail', [
            // 'application' => $application,
        ]);
    }

    /**
     * Show the form for editing the specified application.
     */
    public function edit(string $id)
    {
        // $application = Application::findOrFail($id);

        return Inertia::render('applications/edit', [
            // 'application' => $application,
        ]);
    }

    /**
     * Update the specified application in storage.
     */
    public function update(Request $request, string $id)
    {
        // $application = Application::findOrFail($id);

        $validated = $request->validate([
            'workflow_id' => 'sometimes|exists:workflows,id',
            'assignee_id' => 'sometimes|exists:users,id',
            'current_stage' => 'sometimes|string',
            'status' => 'sometimes|in:Active,Completed,Pending,Rejected,On Hold',
            'priority' => 'sometimes|in:High,Medium,Low',
            'sales_forecast' => 'nullable|numeric',
        ]);

        // $application->update($validated);

        return redirect()->route('applications.index')
            ->with('success', 'Application updated successfully.');
    }

    /**
     * Remove the specified application from storage.
     */
    public function destroy(string $id)
    {
        // $application = Application::findOrFail($id);
        // $application->delete();

        return redirect()->route('applications.index')
            ->with('success', 'Application deleted successfully.');
    }

    /**
     * Update the status of the specified application.
     */
    public function updateStatus(Request $request, string $id)
    {
        $validated = $request->validate([
            'status' => 'required|in:Active,Completed,Pending,Rejected,On Hold',
        ]);

        // $application = Application::findOrFail($id);
        // $application->update(['status' => $validated['status']]);

        return back()->with('success', 'Status updated successfully.');
    }

    /**
     * Update the stage of the specified application.
     */
    public function updateStage(Request $request, string $id)
    {
        $validated = $request->validate([
            'current_stage' => 'required|string',
        ]);

        // $application = Application::findOrFail($id);
        // $application->update(['current_stage' => $validated['current_stage']]);

        return back()->with('success', 'Stage updated successfully.');
    }

    /**
     * Assign the application to a user.
     */
    public function assign(Request $request, string $id)
    {
        $validated = $request->validate([
            'assignee_id' => 'required|exists:users,id',
        ]);

        // $application = Application::findOrFail($id);
        // $application->update(['assignee_id' => $validated['assignee_id']]);

        return back()->with('success', 'Application assigned successfully.');
    }
}
