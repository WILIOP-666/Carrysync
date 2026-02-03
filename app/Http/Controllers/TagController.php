<?php

namespace App\Http\Controllers;

use App\Models\TagsItem;
use App\Models\TagsType;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class TagController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        // Ambil semua Type beserta Items-nya (Eager Loading)
        // Gunakan 'with' agar hemat query (mencegah N+1 Problem)
        $tagGroupsRaw = TagsType::with('items')->get();

        // Transformasi data DB agar sesuai dengan struktur Props Frontend
        $tagGroups = $tagGroupsRaw->map(function ($type) {
            return [
                'id' => (string) $type->id, // Cast ke string agar konsisten dengan interface frontend
                'title' => $type->tags_type_name, // Mapping: tags_type_name -> title
                'can_add_new' => true, // Default logic
                'items' => $type->items->map(function ($item) {
                    return [
                        'id' => $item->id,
                        'name' => $item->tags_item_name, // Mapping: tags_item_name -> name
                        'color' => $item->item_color,    // Mapping: item_color -> color
                        'is_active' => (bool) $item->status, // Mapping: status (0/1) -> is_active (true/false)
                    ];
                }),
            ];
        });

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
        // 1. Validasi Input
        $validated = $request->validate([
            'title' => 'required|string|max:255', // Frontend mengirim 'title'
        ]);

        // 2. Simpan ke Database
        // Kita map 'title' dari frontend ke 'tags_type_name' database
        TagsType::create([
            'tags_type_name' => $validated['title']
        ]);

        // 3. Redirect kembali (Inertia akan otomatis refresh props)
        return redirect()->back()->with('message', 'Tag Group created successfully.');
    }

    /**
     * Store a newly created item.
     * Method kustom untuk menyimpan ITEM / TAG baru.
     */
    public function storeItem(Request $request)
    {
        // 1. Validasi Input
        $validated = $request->validate([
            'group_id' => 'required|exists:tags_types,id', // Pastikan ID Group valid
            'name'     => 'required|string|max:255',
            'color'    => [
                'required',
                // Pastikan warna sesuai ENUM di database
                Rule::in(['#101828', '#6363AE', '#F79009', '#079455', '#FF452C'])
            ],
        ]);

        // 2. Simpan ke Database
        TagsItem::create([
            'tags_types_id'  => $validated['group_id'],
            'tags_item_name' => $validated['name'],
            'item_color'     => $validated['color'],
            'status'         => true, // Default Active
        ]);

        // 3. Redirect kembali
        return redirect()->back()->with('message', 'Tag Item created successfully.');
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
     * Digunakan untuk Update JUDUL GROUP (Type)
     */
    public function update(Request $request, string $id)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
        ]);

        $tagGroup = TagsType::findOrFail($id);
        $tagGroup->update([
            'tags_type_name' => $validated['title']
        ]);

        return redirect()->back()->with('message', 'Tag Group updated successfully.');
    }

    /**
     * Update the specified Item.
     * Method Kustom untuk Update ITEM (Nama, Warna, Status)
     */
    public function updateItem(Request $request, string $id)
    {
        $item = TagsItem::findOrFail($id);

        // Validasi input (bisa parsial, karena user mungkin cuma ganti status aja, atau warna aja)
        $validated = $request->validate([
            'name'      => 'nullable|string|max:255',
            'color'     => ['nullable', Rule::in(['#101828', '#6363AE', '#F79009', '#079455', '#FF452C'])],
            'is_active' => 'nullable|boolean', // Frontend kirim boolean true/false
        ]);

        // Mapping Data untuk Update
        $updateData = [];

        if ($request->has('name')) {
            $updateData['tags_item_name'] = $validated['name'];
        }

        if ($request->has('color')) {
            $updateData['item_color'] = $validated['color'];
        }

        // Mapping is_active (frontend) ke status (database)
        if ($request->has('is_active')) {
            $updateData['status'] = $validated['is_active'];
        }

        $item->update($updateData);

        return redirect()->back()->with('message', 'Tag Item updated successfully.');
    }

    /**
     * Remove the specified Group (Type) from storage.
     */
    public function destroy(string $id)
    {
        // Hapus Group (Item di dalamnya otomatis terhapus karena on delete cascade di migration)
        TagsType::findOrFail($id)->delete();

        return redirect()->back()->with('message', 'Tag Group deleted successfully.');
    }

    /**
     * Remove the specified Item from storage.
     */
    public function destroyItem(string $id)
    {
        TagsItem::findOrFail($id)->delete();

        return redirect()->back()->with('message', 'Tag Item deleted successfully.');
    }
}
