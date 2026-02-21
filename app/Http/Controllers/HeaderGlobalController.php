<?php

namespace App\Http\Controllers;

use App\Models\OfficeBranch;
use Illuminate\Support\Carbon;
use Illuminate\Http\Request;

class HeaderGlobalController extends Controller
{
    /**
     * Get active office branches for header filters.
     */
    public static function getBranches()
    {
        return OfficeBranch::select('office_branch_id', 'office_name')
            ->where('is_active', true)
            ->orderBy('office_name')
            ->get();
    }

    /**
     * Resolve a date preset into a [start, end] Carbon range.
     */
    public static function resolveDateRange(?string $preset): ?array
    {
        if (!$preset) return null;

        $now = Carbon::now();
        return match ($preset) {
            'today'      => [$now->copy()->startOfDay(),  $now->copy()->endOfDay()],
            'yesterday'  => [$now->copy()->subDay()->startOfDay(), $now->copy()->subDay()->endOfDay()],
            'this_week'  => [$now->copy()->startOfWeek(), $now->copy()->endOfWeek()],
            'last_week'  => [$now->copy()->subWeek()->startOfWeek(), $now->copy()->subWeek()->endOfWeek()],
            'this_month' => [$now->copy()->startOfMonth(), $now->copy()->endOfMonth()],
            'last_month' => [$now->copy()->subMonth()->startOfMonth(), $now->copy()->subMonth()->endOfMonth()],
            default      => null,
        };
    }

    /**
     * Get the echoed filter state for the frontend to restore UI.
     */
    public static function getFilters(Request $request)
    {
        return [
            'branch'    => $request->query('branch') ?? 'all',
            'date'      => $request->query('date'),
            'date_from' => $request->query('date_from'),
            'date_to'   => $request->query('date_to'),
        ];
    }
}
