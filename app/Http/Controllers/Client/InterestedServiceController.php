<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Models\InterestedService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class InterestedServiceController extends Controller
{
    /**
     * Store a new interested service for a client.
     */
    public function store(Request $request, $clientId)
    {
        $validated = $request->validate([
            'workflow_id' => 'nullable|exists:workflows,workflow_id',
            'partner_id' => 'nullable|exists:partners,partner_id',
            'product_id' => 'nullable|exists:products,product_id',
            'office_branch_id' => 'nullable|exists:office_branches,office_branch_id',
            'status' => 'required|string|max:50',
            'expected_start_date' => 'nullable|date',
            'expected_win_date' => 'nullable|date',
            'comment' => 'nullable|string',
        ]);

        $validated['client_id'] = $clientId;
        $validated['added_by'] = Auth::id();
        $validated['edited_by'] = Auth::id();

        InterestedService::create($validated);

        return redirect()->back()->with('success', 'Interested service added successfully.');
    }

    /**
     * Update an existing interested service.
     */
    public function update(Request $request, $clientId, $serviceId)
    {
        $service = InterestedService::where('service_id', $serviceId)
            ->where('client_id', $clientId)
            ->firstOrFail();

        $validated = $request->validate([
            'workflow_id' => 'nullable|exists:workflows,workflow_id',
            'partner_id' => 'nullable|exists:partners,partner_id',
            'product_id' => 'nullable|exists:products,product_id',
            'office_branch_id' => 'nullable|exists:office_branches,office_branch_id',
            'status' => 'required|string|max:50',
            'expected_start_date' => 'nullable|date',
            'expected_win_date' => 'nullable|date',
            'comment' => 'nullable|string',
        ]);

        $validated['edited_by'] = Auth::id();

        $service->update($validated);

        return redirect()->back()->with('success', 'Interested service updated successfully.');
    }

    /**
     * Delete an interested service.
     */
    public function destroy($clientId, $serviceId)
    {
        $service = InterestedService::where('service_id', $serviceId)
            ->where('client_id', $clientId)
            ->firstOrFail();

        $service->delete();

        return redirect()->back()->with('success', 'Interested service deleted successfully.');
    }
}
