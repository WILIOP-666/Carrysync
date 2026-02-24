<?php

namespace App\Http\Controllers;

use App\Models\Task;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Http\Controllers\HeaderGlobalController;

class TaskController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $tasks = [
            [
                'id'             => 1,
                'title'          => 'Finalize contract signature',
                'clientName'     => 'Alice Johnson',
                'clientAvatar'   => '',
                'category'       => 'Legal',
                'assignee'       => 'John Doe',
                'assigneeAvatar' => '',
                'priority'       => 'high',
                'status'         => 'to_do',
                'dueDate'        => '25-02-2026',
                'attachments'    => [],
            ],
            [
                'id'             => 2,
                'title'          => 'Send invoice for service fee',
                'clientName'     => 'Bob Smith',
                'clientAvatar'   => '',
                'category'       => 'Billing',
                'assignee'       => 'Jane Smith',
                'assigneeAvatar' => '',
                'priority'       => 'medium',
                'status'         => 'to_do',
                'dueDate'        => '26-02-2026',
                'attachments'    => [],
            ],
            [
                'id'             => 3,
                'title'          => 'Schedule medical checkup',
                'clientName'     => 'Charlie Brown',
                'clientAvatar'   => '',
                'category'       => 'Health',
                'assignee'       => 'Alice Wong',
                'assigneeAvatar' => '',
                'priority'       => 'low',
                'status'         => 'in_progress',
                'dueDate'        => '27-02-2026',
                'attachments'    => [],
            ],
            [
                'id'             => 4,
                'title'          => 'Follow up on missing documents',
                'clientName'     => 'David Miller',
                'clientAvatar'   => '',
                'category'       => 'Follow Up',
                'assignee'       => 'Tom Brown',
                'assigneeAvatar' => '',
                'priority'       => 'urgent',
                'status'         => 'in_progress',
                'dueDate'        => '28-02-2026',
                'attachments'    => [],
            ],
            [
                'id'             => 5,
                'title'          => 'Review visa application',
                'clientName'     => 'Eve Wilson',
                'clientAvatar'   => '',
                'category'       => 'Review',
                'assignee'       => 'Sarah Connor',
                'assigneeAvatar' => '',
                'priority'       => 'medium',
                'status'         => 'in_review',
                'dueDate'        => '01-03-2026',
                'attachments'    => [],
            ],
            [
                'id'             => 6,
                'title'          => 'Update bank account details',
                'clientName'     => 'Frank Moore',
                'clientAvatar'   => '',
                'category'       => 'Accounts',
                'assignee'       => 'Michael Scott',
                'assigneeAvatar' => '',
                'priority'       => 'low',
                'status'         => 'completed',
                'dueDate'        => '02-03-2026',
                'attachments'    => [],
            ],
            [
                'id'             => 7,
                'title'          => 'Consultation meeting',
                'clientName'     => 'Grace Lee',
                'clientAvatar'   => '',
                'category'       => 'Meeting',
                'assignee'       => 'Dwight Schrute',
                'assigneeAvatar' => '',
                'priority'       => 'medium',
                'status'         => 'cancelled',
                'dueDate'        => '03-03-2026',
                'attachments'    => [],
            ],
        ];

        return Inertia::render('task/index', [
            'tasks'    => $tasks,
            'branches' => HeaderGlobalController::getBranches(),
            'filters'  => HeaderGlobalController::getFilters($request),
        ]);
    }

    /**
     * Show the form for creating a new resource.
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
    public function show(Task $task)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Task $task)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Task $task)
    {
        $validated = $request->validate([
            'status' => 'sometimes|string|in:to_do,in_progress,in_review,completed,cancelled',
            'title' => 'sometimes|string|max:255',
            // ... add other fields if needed ...
        ]);

        $task->update($validated);

        return redirect()->back();
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Task $task)
    {
        //
    }
}