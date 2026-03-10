<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\ProductType;
use App\Models\PartnerType;
use App\Models\DiscontinueReason;
use App\Models\MasterCategory;

class ServiceSettingsController extends Controller
{
    public function index(Request $request)
    {
        $activeTab = $request->query('tab', 'Products');
        $search = $request->query('search', '');

        // Define mapping closures for consistency
        $mapProductPartner = function ($item) {
            return [
                'id' => $item->id,
                'category' => $item->masterCategory->category ?? '-',
                'type' => $item->type,
                'status' => $item->is_active ? 'Active' : 'Inactive',
                'isActive' => (bool) $item->is_active
            ];
        };

        $mapDiscontinue = function ($item) {
            return [
                'id' => $item->id,
                'name' => $item->reason_name,
                'isActive' => (bool) $item->is_active,
                'status' => $item->is_active ? 'Active' : 'Inactive'
            ];
        };

        // Fetch All Data
        $products = ProductType::with('masterCategory')
            ->select('product_type_id as id', 'type', 'master_category_id', 'is_active')
            ->orderBy('created_at', 'desc')
            ->get()
            ->map($mapProductPartner);

        $partners = PartnerType::with('masterCategory')
            ->select('partner_type_id as id', 'type', 'master_category_id', 'is_active')
            ->orderBy('created_at', 'desc')
            ->get()
            ->map($mapProductPartner);

        $discontinue = DiscontinueReason::select('discontinue_reason_id as id', 'reason_name', 'is_active')
            ->orderBy('created_at', 'desc')
            ->get()
            ->map($mapDiscontinue);

        // Determine initialData based on activeTab (for backward compatibility if needed, using pre-fetched)
        $initialData = [];
        if ($activeTab === 'Products') $initialData = $products;
        elseif ($activeTab === 'Partners') $initialData = $partners;
        elseif ($activeTab === 'Discontinue') $initialData = $discontinue;

        // Apply search if needed (client-side search usually enough for small lists, but if server-side filtering was expected:
        // The original logic filtered by search query. Since we load ALL, we pass ALL.
        // Frontend has client-side filtering already implemented in index.tsx lines 167-171.
        // So passing all data is safe and preferred for instant load.)

        return Inertia::render('serviceSettings/index', [
            'initialData' => $initialData->values(),
            'initialTab' => $activeTab,
            'masterCategories' => MasterCategory::select('category')->pluck('category'),
            'allData' => [
                'Products' => $products->values(),
                'Partners' => $partners->values(),
                'Discontinue' => $discontinue->values()
            ]
        ]);
    }

    // ... store and update methods remain the same ...
    public function store(Request $request)
    {
        $tab = $request->input('tab');

        if ($tab === 'Discontinue') {
            $request->validate(['name' => 'required|string|max:255']);
            DiscontinueReason::create([
                'reason_name' => $request->name,
                'is_active' => true
            ]);
            return redirect()->back()->with('success', 'Discontinue reason added successfully.');
        }

        $request->validate([
            'category' => 'required|exists:master_categorys,category',
            'type' => 'required|string|max:255',
            'status' => 'required|in:Active,Inactive'
        ]);

        $masterCat = MasterCategory::where('category', $request->category)->first();
        $isActive = $request->status === 'Active';

        if ($tab === 'Products') {
            ProductType::create([
                'master_category_id' => $masterCat->master_category_id,
                'type' => $request->type,
                'is_active' => $isActive
            ]);
        } elseif ($tab === 'Partners') {
            PartnerType::create([
                'master_category_id' => $masterCat->master_category_id,
                'type' => $request->type,
                'is_active' => $isActive
            ]);
        }
        return redirect()->back()->with('success', 'Item added successfully.');
    }

    public function update(Request $request, $id)
    {
        $tab = $request->input('tab');
        $field = $request->input('field');
        $value = $request->input('value');

        if ($tab === 'Discontinue') {
            $reason = DiscontinueReason::findOrFail($id);
            if ($field === 'isActive') $reason->update(['is_active' => $value]);
            if ($field === 'name') $reason->update(['reason_name' => $value]);
            return redirect()->back();
        }

        $model = $tab === 'Products' ? ProductType::findOrFail($id) : PartnerType::findOrFail($id);

        if ($field === 'status') {
            $model->update(['is_active' => $value === 'Active']);
        } elseif ($field === 'type') {
            $model->update(['type' => $value]);
        } elseif ($field === 'category') {
            $masterCat = MasterCategory::where('category', $value)->first();
            if ($masterCat) {
                $model->update(['master_category_id' => $masterCat->master_category_id]);
            }
        }
        return redirect()->back()->with('success', 'Updated successfully.');
    }

    public function destroy(Request $request, $id)
    {
        $tab = $request->input('tab');

        if ($tab === 'Discontinue') {
            $reason = DiscontinueReason::findOrFail($id);
            $reason->delete();
            return redirect()->back()->with('success', 'Discontinue reason deleted successfully.');
        }

        if ($tab === 'Products') {
            $product = ProductType::findOrFail($id);
            $product->delete();
            return redirect()->back()->with('success', 'Product deleted successfully.');
        } elseif ($tab === 'Partners') {
            $partner = PartnerType::findOrFail($id);
            $partner->delete();
            return redirect()->back()->with('success', 'Partner deleted successfully.');
        }

        return redirect()->back()->with('error', 'Invalid tab provided.');
    }

    public function bulkDestroy(Request $request)
    {
        $request->validate([
            'ids' => 'required|array',
            'tab' => 'required|in:Products,Partners,Discontinue'
        ]);

        $tab = $request->input('tab');
        $ids = $request->ids;

        \DB::beginTransaction();
        try {
            if ($tab === 'Discontinue') {
                DiscontinueReason::whereIn('discontinue_reason_id', $ids)->delete();
            } elseif ($tab === 'Products') {
                ProductType::whereIn('product_type_id', $ids)->delete();
            } elseif ($tab === 'Partners') {
                PartnerType::whereIn('partner_type_id', $ids)->delete();
            }

            \DB::commit();
            return redirect()->back()->with('success', "Selected {$tab} deleted successfully.");
        } catch (\Exception $e) {
            \DB::rollBack();
            return redirect()->back()->withErrors(['error' => "Failed to delete selected items: " . $e->getMessage()]);
        }
    }
}
