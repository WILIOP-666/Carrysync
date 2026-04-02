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
        // Text fields
        'name' => 'name',
        'email' => 'email',
        'phone' => 'phone',
        'added_from' => 'added_from',
        'internal_id' => 'internal_id',
        'client_id' => 'client_id',
        
        // Relationship fields
        'assignee' => 'assignee_id',
        'branches' => 'office_branch_id',
        
        // Status and categorization
        'status' => 'status',
        'client_portal' => 'client_portal',
        'tags' => 'tags',
        
        // Numeric fields
        'rating' => 'rating',
        'priority' => 'priority',
        'followers' => 'followers_count',
        'application' => 'applications_count',
        
        // Date fields
        'created_date' => 'created_at',
        'updated_date' => 'updated_at',
        'dob' => 'dob',
    ];

    /**
     * Apply filters to a query builder instance
     *
     * @param Builder $query
     * @param mixed $filtersData
     * @return Builder
     */
    public function applyFilters(Builder $query, $filtersData): Builder
    {
        try {
            // Handle empty/null filters
            if (empty($filtersData)) {
                return $query;
            }

            // Parse from string or prefix array
            if (is_string($filtersData)) {
                $filters = $this->parseFilters($filtersData);
            } elseif (is_array($filtersData)) {
                $filters = $this->parseQueryPrefixes($filtersData);
            } else {
                return $query;
            }

            if (empty($filters)) {
                return $query;
            }

            // Log filters for debugging
            Log::info('Applying client filters', [
                'filters' => $filters,
                'user_id' => auth()->id(),
            ]);

            // Apply each condition (AND logic)
            foreach ($filters as $condition) {
                if (!$this->validateCondition($condition)) {
                    Log::warning('Invalid filter condition', ['condition' => $condition]);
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
            $trimmedFilters = trim($filtersJson);
            // Check if it's base64 encoded (it doesn't start with '[')
            if (!str_starts_with($trimmedFilters, '[')) {
                $decoded = base64_decode($trimmedFilters, true);
                if ($decoded !== false) {
                    $filtersJson = $decoded;
                }
            }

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
     * Extract filter conditions by scanning array keys for double-underscore `__` 
     * 
     * @param array $queryParams
     * @return array
     */
    private function parseQueryPrefixes(array $queryParams): array
    {
        $filters = [];
        foreach ($queryParams as $key => $value) {
            if (strpos($key, '__') !== false) {
                $parts = explode('__', $key, 2);
                if (count($parts) === 2) {
                    $filters[] = [
                        'column' => $parts[0],
                        'condition' => str_replace('_', ' ', $parts[1]),
                        'value' => $value
                    ];
                }
            }
        }
        return $filters;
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
            
            // Skip if column mapping doesn't exist
            if ($column === null) {
                Log::warning('Skipping filter - column not mapped', [
                    'column' => $condition['column'],
                    'user_id' => auth()->id(),
                ]);
                return $query;
            }
            
            $operator = $condition['condition'];
            $value = $condition['value'];

            // Handle null values
            if ($value === null || $value === '') {
                return $query;
            }

            // Map condition to SQL
            switch ($operator) {
                case 'is':
                    if (is_array($value)) {
                        return $query->whereIn($column, $value);
                    }
                    return $query->where($column, '=', $value);

                case 'is not':
                    if (is_array($value)) {
                        return $query->whereNotIn($column, $value);
                    }
                    return $query->where($column, '!=', $value);

                case 'contains':
                    if (is_array($value)) {
                        return $query->where(function ($q) use ($column, $value) {
                            foreach ($value as $val) {
                                $q->orWhere($column, 'LIKE', "%{$val}%");
                            }
                        });
                    }
                    return $query->where($column, 'LIKE', "%{$value}%");

                case 'does not contain':
                    if (is_array($value)) {
                        return $query->where(function ($q) use ($column, $value) {
                            foreach ($value as $val) {
                                $q->where($column, 'NOT LIKE', "%{$val}%");
                            }
                        });
                    }
                    return $query->where($column, 'NOT LIKE', "%{$value}%");

                case '>':
                case '<':
                case '>=':
                case '<=':
                case '=':
                case '!=':
                    if ($column === 'applications_count') {
                        return $query->has('applications', $operator, $value);
                    }
                    // For numeric comparisons on string columns, cast to appropriate type
                    if (in_array($column, ['priority', 'rating'])) {
                        return $query->whereRaw("CAST({$column} AS SIGNED) {$operator} ?", [$value]);
                    }
                    return $query->where($column, $operator, $value);

                case 'before':
                    return $query->whereDate($column, '<', $value);

                case 'after':
                    return $query->whereDate($column, '>', $value);

                case 'between':
                    if (is_array($value) && isset($value['from'], $value['to'])) {
                        if (in_array($column, ['created_at', 'updated_at'])) {
                            return $query->whereDate($column, '>=', $value['from'])
                                         ->whereDate($column, '<=', $value['to']);
                        }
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
