<?php

namespace App\Http\Controllers;

use App\Models\SavedFilter;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;

class SavedFilterController extends Controller
{
    /**
     * List all saved filters for the authenticated user.
     *
     * @return JsonResponse
     */
    public function index(): JsonResponse
    {
        $filters = SavedFilter::forUser(Auth::id())->get();

        return response()->json([
            'filters' => $filters,
        ]);
    }

    /**
     * Store a new saved filter.
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function store(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'name' => 'required|string|max:255',
                'filters' => 'required|json|max:10000',
            ]);

            // Decode and validate filter structure
            $filtersArray = json_decode($validated['filters'], true);
            
            if (!is_array($filtersArray)) {
                throw ValidationException::withMessages([
                    'filters' => ['Filters must be a valid JSON array.'],
                ]);
            }

            if (count($filtersArray) > 10) {
                throw ValidationException::withMessages([
                    'filters' => ['Maximum 10 filter conditions allowed.'],
                ]);
            }

            // Validate each condition has required fields
            foreach ($filtersArray as $index => $condition) {
                if (!isset($condition['column']) || !isset($condition['condition']) || !isset($condition['value'])) {
                    throw ValidationException::withMessages([
                        'filters' => ["Filter condition at index {$index} is missing required fields."],
                    ]);
                }
            }

            $filter = SavedFilter::create([
                'user_id' => Auth::id(),
                'name' => $validated['name'],
                'filters' => $filtersArray,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Filter saved successfully',
                'filter' => $filter,
            ], 201);

        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            Log::error('Failed to save filter', [
                'error' => $e->getMessage(),
                'user_id' => Auth::id(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to save filter. Please try again.',
            ], 500);
        }
    }

    /**
     * Update an existing saved filter.
     *
     * @param Request $request
     * @param int $id
     * @return JsonResponse
     */
    public function update(Request $request, int $id): JsonResponse
    {
        try {
            $filter = SavedFilter::findOrFail($id);

            // Authorization check
            if ($filter->user_id !== Auth::id()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized to update this filter.',
                ], 403);
            }

            $validated = $request->validate([
                'name' => 'sometimes|string|max:255',
                'filters' => 'required|json|max:10000',
            ]);

            // Decode and validate filter structure
            $filtersArray = json_decode($validated['filters'], true);
            
            if (!is_array($filtersArray)) {
                throw ValidationException::withMessages([
                    'filters' => ['Filters must be a valid JSON array.'],
                ]);
            }

            if (count($filtersArray) > 10) {
                throw ValidationException::withMessages([
                    'filters' => ['Maximum 10 filter conditions allowed.'],
                ]);
            }

            foreach ($filtersArray as $index => $condition) {
                if (!isset($condition['column']) || !isset($condition['condition']) || !isset($condition['value'])) {
                    throw ValidationException::withMessages([
                        'filters' => ["Filter condition at index {$index} is missing required fields."],
                    ]);
                }
            }

            if (isset($validated['name'])) {
                $filter->name = $validated['name'];
            }
            $filter->filters = $filtersArray;
            
            $filter->save();

            return response()->json([
                'success' => true,
                'message' => 'Filter updated successfully',
                'filter' => $filter,
            ]);

        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Filter not found.',
            ], 404);
        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            Log::error('Failed to update filter', [
                'error' => $e->getMessage(),
                'filter_id' => $id,
                'user_id' => Auth::id(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to update filter. Please try again.',
            ], 500);
        }
    }

    /**
     * Delete a saved filter.
     *
     * @param int $id
     * @return JsonResponse
     */
    public function destroy(int $id): JsonResponse
    {
        try {
            $filter = SavedFilter::findOrFail($id);

            // Authorization check: ensure user can only delete their own filters
            if ($filter->user_id !== Auth::id()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized to delete this filter.',
                ], 403);
            }

            $filter->delete();

            return response()->json([
                'success' => true,
                'message' => 'Filter deleted successfully',
            ]);

        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Filter not found.',
            ], 404);
        } catch (\Exception $e) {
            Log::error('Failed to delete filter', [
                'error' => $e->getMessage(),
                'filter_id' => $id,
                'user_id' => Auth::id(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to delete filter. Please try again.',
            ], 500);
        }
    }
}
