<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Partner;
use App\Models\PartnerBranch;
use App\Models\ProductType;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class ProductController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $perPage = $request->input('per_page', 6);
        $search = $request->input('search', '');

        
        $query = Product::query()
            ->with([
                'productType:product_type_id,type',
                'branches:partner_branch_id,branch_name',
                'partner:partner_id,partner_name'
            ])
            ->select('product_id', 'name', 'sync', 'partner_id', 'product_type_id', 'enrolled', 'in_progress');

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                ->orWhere('partner_id', 'like', "%{$search}%")
                ->orWhereHas('productType', function($q) use ($search) {
                $q->where('type', 'like', "%{$search}%");
                })
                ->orWhereHas('branches', function($q) use ($search) {
                    $q->where('branch_name', 'like', "%{$search}%");
                });
            });
        }

        $products = $query->orderBy('created_at', 'asc')
            ->paginate($perPage)
            ->withQueryString();

        return Inertia::render('products/index', [
            'productsData' => $products->items(),
            'pagination' => [
                'current_page' => $products->currentPage(),
                'last_page' => $products->lastPage(),
                'per_page' => $products->perPage(),
                'total' => $products->total(),
                'from' => $products->firstItem(),
                'to' => $products->lastItem(),
                'has_more_pages' => $products->hasMorePages(),
            ],
            'filters' => [
                'search' => $search,
                'per_page' => $perPage,
            ],
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $partners = Partner::with('partnerBranches')->get();
        $productType = ProductType::all();
        
        return inertia('products/create', [
            'partners' => $partners,
            'productType' => $productType,
        ]);
    }


    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'partner_id' => 'required|exists:partners,partner_id',
            'branch_ids' => 'required|array|min:1',
            'branch_ids.*' => 'exists:partner_branches,partner_branch_id',
            'product_type_id' => 'required|string',
            'revenue_type' => 'required|in:revenue_from_client,commision_from_partner',
            'duration' => 'nullable|string|max:255',
            'intake_months' => 'nullable|array',
            'intake_months.*' => 'string|in:january,february,march,april,may,june,july,august,september,october,november,december',
            'description' => 'nullable|string',
            'notes' => 'nullable|string',
        ]);

        try {
            DB::beginTransaction();

            // Create the product
            $product = Product::create([
                'name' => $validated['name'],
                'partner_id' => $validated['partner_id'],
                'product_type_id' => $validated['product_type_id'],
                'revenue_type' => $validated['revenue_type'],
                'duration' => $validated['duration'] ?? null,
                'intake_month' => !empty($validated['intake_months']) 
                    ? json_encode($validated['intake_months']) 
                    : null,
                'description' => $validated['description'] ?? null,
                'notes' => $validated['notes'] ?? null,
            ]);

            // Attach branches to the product
            if (!empty($validated['branch_ids'])) {
                $product->branches()->attach($validated['branch_ids']);
            }

            DB::commit();

            return redirect()
                ->route('products.index')
                ->with('success', 'Product created successfully!');

        } catch (\Exception $e) {
            DB::rollBack();
            
            return back()
                ->withInput()
                ->withErrors(['error' => 'Failed to create product: ' . $e->getMessage()]);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(Product $product)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Product $product)
    {
        // Load the product with its relationships
        $product->load(['partner.partnerBranches', 'branches', 'productType']);
        
        // Get all partners with their branches for the dropdown
        $partners = Partner::with('partnerBranches')->get();
        $productType = ProductType::all();
        
        // Format the product data for the form
        $productData = [
            'product_id' => $product->product_id,
            'name' => $product->name,
            'partner_id' => $product->partner_id,
            'branch_ids' => $product->branches->pluck('partner_branch_id')->toArray(),
            'product_type_id' => $product->product_type_id,
            'revenue_type' => $product->revenue_type,
            'duration' => $product->duration,
            'intake_months' => $product->intake_month ? json_decode($product->intake_month, true) : [],
            'description' => $product->description,
            'notes' => $product->notes,
        ];
        
        return inertia('products/edit', [
            'product' => $productData,
            'partners' => $partners,
            'productType' => $productType,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Product $product)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'partner_id' => 'required|exists:partners,partner_id',
            'branch_ids' => 'required|array|min:1',
            'branch_ids.*' => 'exists:partner_branches,partner_branch_id',
            'product_type_id' => 'required|string',
            'revenue_type' => 'required|in:revenue_from_client,commision_from_partner',
            'duration' => 'nullable|string|max:255',
            'intake_months' => 'nullable|array',
            'intake_months.*' => 'string|in:january,february,march,april,may,june,july,august,september,october,november,december',
            'description' => 'nullable|string',
            'notes' => 'nullable|string',
        ]);

        try {
            DB::beginTransaction();

            // Update the product
            $product->update([
                'name' => $validated['name'],
                'partner_id' => $validated['partner_id'],
                'product_type_id' => $validated['product_type_id'],
                'revenue_type' => $validated['revenue_type'],
                'duration' => $validated['duration'] ?? null,
                'intake_month' => !empty($validated['intake_months']) 
                    ? json_encode($validated['intake_months']) 
                    : null,
                'description' => $validated['description'] ?? null,
                'notes' => $validated['notes'] ?? null,
            ]);

            // Sync branches (this will remove old associations and add new ones)
            if (!empty($validated['branch_ids'])) {
                $product->branches()->sync($validated['branch_ids']);
            } else {
                $product->branches()->detach();
            }

            DB::commit();

            return redirect()
                ->route('products.index')
                ->with('success', 'Product updated successfully!');

        } catch (\Exception $e) {
            DB::rollBack();
            
            return back()
                ->withInput()
                ->withErrors(['error' => 'Failed to update product: ' . $e->getMessage()]);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        try {
            DB::transaction(function () use ($id) {
                $product = Product::findOrFail($id);

                // 1. Detach all branches from the pivot table (many-to-many)
                $product->branches()->detach();

                // 2. Delete the partner
                $product->delete();
            });

            return redirect()->route('products.index')
                ->with('success', 'Product deleted successfully.');
                
        } catch (\Exception $e) {
            return redirect()->route('products.index')
                ->with('error', 'Failed to delete products: ' . $e->getMessage());
        }
    }
}
