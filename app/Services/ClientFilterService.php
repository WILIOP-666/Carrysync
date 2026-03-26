<?php

namespace App\Services;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Log;

class ClientFilterService
{
    /**
     * Column mapping from filter keys to database columns
     */
    private const COLUMN_MAP = [
        'name' => 'name',
        'email' => 'email',
        'tags' => 'tags',
        'status' => 'status',
        'priority' => 'priority',
        'created_date' => 'created_at',
        'assignee' => 'assignee_id',
        'branch' => 'office_branch_id',
        'phone' => 'phone',
        'added_from' => 'added_from',
    ];

    /**
     * Apply filters to a query builder instance
     * 
     * @param Builder $query
     * @param string|null $filtersJson
     * @return Builder
     */
    public function applyFilters(Builder $query, ?string $filtersJson): Builder
    {
        try {
            // Handle empty/null filters
            if (empty($filtersJson)) {
                return $query;
            }

            // Parse JSON
            $filters = $this->parseFilters($filtersJson);
            
            if (empty($filters)) {
                return $query;
            }

            // Apply each condition (AND logic)
            foreach ($filters as $condition) {
                if (!$this->validateCondition($condition)) {
                    continue; // Skip invalid conditions
                }

                $query = $this->applyCondition($query, $condition);
            }

            return $query;
        } catch (\Exception $e) {
            // Log the exception and return unfiltered results
            Log::error('Exception occurred while applying filters', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
                'filters_json' => $filtersJson,
                'user_id' => auth()->id(),
            ]);
            
            // Return unfiltered query to prevent breaking the application
            return $query;
        }
    }

    /**
     * Parse and validate filter JSON
     * 
     * @param string $filtersJson
     * @return array
     */
    private function parseFilters(string $filtersJson): array
    {
        try {
            $filters = json_decode($filtersJson, true);
            
            // Check for JSON decode errors
            if (json_last_error() !== JSON_ERROR_NONE) {
                Log::warning('Malformed filter JSON', [
                    'error' => json_last_error_msg(),
                    'filters_json' => $filtersJson,
                    'user_id' => auth()->id(),
                ]);
                return [];
            }
            
            if (!is_array($filters)) {
                Log::warning('Invalid filter JSON structure - not an array', [
                    'filters_json' => $filtersJson,
                    'user_id' => auth()->id(),
                ]);
                return [];
            }

            return $filters;
        } catch (\Exception $e) {
            Log::error('Exception while parsing filter JSON', [
                'error' => $e->getMessage(),
                'filters_json' => $filtersJson,
                'user_id' => auth()->id(),
            ]);
            return [];
        }
    }

    /**
     * Apply a single filter condition
     * 
     * @param Builder $query
     * @param array $condition
     * @return Builder
     */
    private function applyCondition(Builder $query, array $condition): Builder
    {
        try {
            $column = $this->getColumnName($condition['column']);
            $operator = $condition['condition'];
            $value = $condition['value'];

            // Handle null values
            if ($value === null || $value === '') {
                return $query;
            }

            // Map condition to SQL
            switch ($operator) {
                case 'is':
                    return $query->where($column, '=', $value);

                case 'is not':
                    return $query->where($column, '!=', $value);

                case 'contains':
                    return $query->where($column, 'LIKE', "%{$value}%");

                case 'does not contain':
                    return $query->where($column, 'NOT LIKE', "%{$value}%");

                case '>':
                case '<':
                case '>=':
                case '<=':
                case '=':
                case '!=':
                    // For numeric comparisons on the priority column (which is stored as string),
                    // cast to integer for proper numeric comparison
                    if ($column === 'priority') {
                        return $query->whereRaw("CAST({$column} AS SIGNED) {$operator} ?", [$value]);
                    }
                    return $query->where($column, $operator, $value);

                case 'before':
                    return $query->whereDate($column, '<', $value);

                case 'after':
                    return $query->whereDate($column, '>', $value);

                case 'between':
                    if (is_array($value) && isset($value['from'], $value['to'])) {
                        return $query->whereBetween($column, [$value['from'], $value['to']]);
                    }
                    return $query;

                case 'contains any':
                    if (is_array($value)) {
                        return $query->where(function ($q) use ($column, $value) {
                            foreach ($value as $tag) {
                                $q->orWhere($column, 'LIKE', "%{$tag}%");
                            }
                        });
                    }
                    return $query;

                case 'contains all':
                    if (is_array($value)) {
                        foreach ($value as $tag) {
                            $query->where($column, 'LIKE', "%{$tag}%");
                        }
                    }
                    return $query;

                default:
                    Log::warning('Unknown filter operator', [
                        'operator' => $operator,
                        'column' => $condition['column'],
                        'user_id' => auth()->id(),
                    ]);
                    return $query;
            }
        } catch (\Exception $e) {
            // Log the exception and continue without this condition
            Log::error('Exception while applying filter condition', [
                'error' => $e->getMessage(),
                'condition' => $condition,
                'user_id' => auth()->id(),
            ]);
            
            // Return query unchanged to continue with other conditions
            return $query;
        }
    }

    /**
     * Get the database column name for a filter key
     * 
     * @param string $key
     * @return string|null
     */
    private function getColumnName(string $key): ?string
    {
        return self::COLUMN_MAP[$key] ?? null;
    }

    /**
     * Validate a filter condition
     * 
     * @param array $condition
     * @return bool
     */
    private function validateCondition(array $condition): bool
    {
        // Check required fields
        if (!isset($condition['column'], $condition['condition'], $condition['value'])) {
            return false;
        }

        // Check column exists
        $column = $this->getColumnName($condition['column']);
        if ($column === null) {
            Log::warning('Invalid filter column', [
                'column' => $condition['column'],
                'user_id' => auth()->id()
            ]);
            return false;
        }

        // Check value is not empty (except for specific cases)
        if ($condition['value'] === '' || $condition['value'] === null) {
            return false;
        }

        return true;
    }
}
