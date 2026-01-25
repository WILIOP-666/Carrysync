<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;

class TagController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        // Data Hardcode Grouped (Priority, Status, Branches)
        $tagGroups = [
            [
                'id' => 'priority',
                'title' => 'Priority',
                'can_add_new' => true,
                'items' => [
                    ['id' => 1, 'name' => 'Low', 'color' => '#1e293b', 'is_active' => true],
                    ['id' => 2, 'name' => 'Medium', 'color' => '#6366f1', 'is_active' => true],
                    ['id' => 3, 'name' => 'High', 'color' => '#f59e0b', 'is_active' => true],
                    ['id' => 4, 'name' => 'Urgent', 'color' => '#ef4444', 'is_active' => true],
                ]
            ],
            [
                'id' => 'status',
                'title' => 'Status',
                'can_add_new' => true,
                'items' => [
                    ['id' => 10, 'name' => 'In Progress', 'color' => '#1e293b', 'is_active' => true],
                    ['id' => 11, 'name' => 'Completed', 'color' => '#22c55e', 'is_active' => true],
                    ['id' => 12, 'name' => 'In Review', 'color' => '#6366f1', 'is_active' => true],
                    ['id' => 13, 'name' => 'To Do', 'color' => '#f59e0b', 'is_active' => true],
                    ['id' => 14, 'name' => 'Cancelled', 'color' => '#ef4444', 'is_active' => true],
                ]
            ],
            [
                'id' => 'branches',
                'title' => 'Branches',
                'can_add_new' => true,
                'items' => [
                    ['id' => 20, 'name' => 'Australia', 'color' => '#1e293b', 'is_active' => true],
                    ['id' => 21, 'name' => 'Birgunj', 'color' => '#6366f1', 'is_active' => true],
                    ['id' => 22, 'name' => 'Kathmandu', 'color' => '#f59e0b', 'is_active' => true],
                    ['id' => 23, 'name' => 'Pokhara', 'color' => '#ef4444', 'is_active' => true],
                ]
            ],
            [
                'id' => 'roles',
                'title' => 'Roles',
                'can_add_new' => true,
                'items' => [
                    ['id' => 30, 'name' => 'Super Admin', 'color' => '#1e293b', 'is_active' => true],
                    ['id' => 31, 'name' => 'Admin', 'color' => '#6366f1', 'is_active' => true],
                    ['id' => 32, 'name' => 'Staff', 'color' => '#6366f1', 'is_active' => true],
                    ['id' => 33, 'name' => 'Manager', 'color' => '#ef4444', 'is_active' => true],
                    ['id' => 33, 'name' => 'Editor', 'color' => '#ef4444', 'is_active' => true],
                ]
            ],
        ];

        return Inertia::render('manageTags/index', [
            'tagGroups' => $tagGroups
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
        // Nanti logic simpan ke DB di sini
        return redirect()->back();
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        // Nanti logic simpan ke DB di sini
        return redirect()->back();
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        // Nanti logic simpan ke DB di sini
        return redirect()->back();
    }
}
