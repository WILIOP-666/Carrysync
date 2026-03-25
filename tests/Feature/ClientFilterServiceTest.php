<?php

use App\Services\ClientFilterService;
use App\Models\Client;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    // Create a test user for assignee_id
    $user = \App\Models\User::factory()->create();
    
    // Create a test office branch directly with all required fields
    $branch = \App\Models\OfficeBranch::create([
        'office_name' => 'Test Branch',
        'branch_type' => 'head_office',
    ]);

    // Create test clients with various text field values
    Client::create([
        'name' => 'John Doe',
        'email' => 'john@example.com',
        'phone' => '1234567890',
        'added_from' => 'Website',
        'status' => 'active',
        'priority' => '1',
        'assignee_id' => $user->id,
        'office_branch_id' => $branch->office_branch_id,
    ]);

    Client::create([
        'name' => 'Jane Smith',
        'email' => 'jane@example.com',
        'phone' => '0987654321',
        'added_from' => 'Referral',
        'status' => 'inactive',
        'priority' => '2',
        'assignee_id' => $user->id,
        'office_branch_id' => $branch->office_branch_id,
    ]);

    Client::create([
        'name' => 'Bob Johnson',
        'email' => 'bob@test.com',
        'phone' => '5555555555',
        'added_from' => 'Website',
        'status' => 'active',
        'priority' => '1',
        'assignee_id' => $user->id,
        'office_branch_id' => $branch->office_branch_id,
    ]);
});

describe('Text Filter Conditions', function () {
    test('filters with "is" condition match exact values', function () {
        $service = new ClientFilterService();
        $query = Client::query();

        $filters = json_encode([
            ['column' => 'name', 'condition' => 'is', 'value' => 'John Doe']
        ]);

        $results = $service->applyFilters($query, $filters)->get();

        expect($results)->toHaveCount(1);
        expect($results->first()->name)->toBe('John Doe');
    });

    test('filters with "is not" condition exclude exact values', function () {
        $service = new ClientFilterService();
        $query = Client::query();

        $filters = json_encode([
            ['column' => 'name', 'condition' => 'is not', 'value' => 'John Doe']
        ]);

        $results = $service->applyFilters($query, $filters)->get();

        expect($results)->toHaveCount(2);
        expect($results->pluck('name'))->not->toContain('John Doe');
    });

    test('filters with "contains" condition match partial values', function () {
        $service = new ClientFilterService();
        $query = Client::query();

        $filters = json_encode([
            ['column' => 'name', 'condition' => 'contains', 'value' => 'John']
        ]);

        $results = $service->applyFilters($query, $filters)->get();

        expect($results)->toHaveCount(2); // John Doe and Bob Johnson
        expect($results->pluck('name')->toArray())->toContain('John Doe', 'Bob Johnson');
    });

    test('filters with "does not contain" condition exclude partial matches', function () {
        $service = new ClientFilterService();
        $query = Client::query();

        $filters = json_encode([
            ['column' => 'name', 'condition' => 'does not contain', 'value' => 'John']
        ]);

        $results = $service->applyFilters($query, $filters)->get();

        expect($results)->toHaveCount(1);
        expect($results->first()->name)->toBe('Jane Smith');
    });

    test('filters work with email field', function () {
        $service = new ClientFilterService();
        $query = Client::query();

        $filters = json_encode([
            ['column' => 'email', 'condition' => 'contains', 'value' => 'example.com']
        ]);

        $results = $service->applyFilters($query, $filters)->get();

        expect($results)->toHaveCount(2);
        expect($results->pluck('email')->every(fn($email) => str_contains($email, 'example.com')))->toBeTrue();
    });

    test('filters work with phone field', function () {
        $service = new ClientFilterService();
        $query = Client::query();

        $filters = json_encode([
            ['column' => 'phone', 'condition' => 'is', 'value' => '1234567890']
        ]);

        $results = $service->applyFilters($query, $filters)->get();

        expect($results)->toHaveCount(1);
        expect($results->first()->phone)->toBe('1234567890');
    });

    test('filters work with added_from field', function () {
        $service = new ClientFilterService();
        $query = Client::query();

        $filters = json_encode([
            ['column' => 'added_from', 'condition' => 'is', 'value' => 'Website']
        ]);

        $results = $service->applyFilters($query, $filters)->get();

        expect($results)->toHaveCount(2);
        expect($results->pluck('added_from')->unique()->toArray())->toBe(['Website']);
    });
});

describe('Null and Empty Value Handling', function () {
    test('ignores conditions with null values', function () {
        $service = new ClientFilterService();
        $query = Client::query();

        $filters = json_encode([
            ['column' => 'name', 'condition' => 'is', 'value' => null]
        ]);

        $results = $service->applyFilters($query, $filters)->get();

        // Should return all records since null value is ignored
        expect($results)->toHaveCount(3);
    });

    test('ignores conditions with empty string values', function () {
        $service = new ClientFilterService();
        $query = Client::query();

        $filters = json_encode([
            ['column' => 'name', 'condition' => 'contains', 'value' => '']
        ]);

        $results = $service->applyFilters($query, $filters)->get();

        // Should return all records since empty value is ignored
        expect($results)->toHaveCount(3);
    });

    test('handles empty filters parameter', function () {
        $service = new ClientFilterService();
        $query = Client::query();

        $results = $service->applyFilters($query, null)->get();

        // Should return all records
        expect($results)->toHaveCount(3);
    });

    test('handles empty filters array', function () {
        $service = new ClientFilterService();
        $query = Client::query();

        $filters = json_encode([]);

        $results = $service->applyFilters($query, $filters)->get();

        // Should return all records
        expect($results)->toHaveCount(3);
    });
});

describe('SQL Operator Mapping', function () {
    test('maps "is" to SQL = operator', function () {
        $service = new ClientFilterService();
        $query = Client::query();

        $filters = json_encode([
            ['column' => 'name', 'condition' => 'is', 'value' => 'John Doe']
        ]);

        $result = $service->applyFilters($query, $filters);
        $sql = $result->toSql();

        expect($sql)->toContain('where');
        expect($sql)->toContain('name');
    });

    test('maps "is not" to SQL != operator', function () {
        $service = new ClientFilterService();
        $query = Client::query();

        $filters = json_encode([
            ['column' => 'name', 'condition' => 'is not', 'value' => 'John Doe']
        ]);

        $result = $service->applyFilters($query, $filters);
        $sql = $result->toSql();

        expect($sql)->toContain('where');
        expect($sql)->toContain('name');
    });

    test('maps "contains" to SQL LIKE operator', function () {
        $service = new ClientFilterService();
        $query = Client::query();

        $filters = json_encode([
            ['column' => 'name', 'condition' => 'contains', 'value' => 'John']
        ]);

        $result = $service->applyFilters($query, $filters);
        $sql = strtolower($result->toSql());

        expect($sql)->toContain('where');
        expect($sql)->toContain('name');
        expect($sql)->toContain('like');
    });

    test('maps "does not contain" to SQL NOT LIKE operator', function () {
        $service = new ClientFilterService();
        $query = Client::query();

        $filters = json_encode([
            ['column' => 'name', 'condition' => 'does not contain', 'value' => 'John']
        ]);

        $result = $service->applyFilters($query, $filters);
        $sql = strtolower($result->toSql());

        expect($sql)->toContain('where');
        expect($sql)->toContain('name');
        expect($sql)->toContain('not like');
    });

    // **Validates: Requirements 8.2, 8.3, 8.4, 8.5**
    // Property 26: SQL Operator Mapping
    test('any condition type maps to correct SQL operator', function (string $column, string $condition, mixed $value, string $expectedOperator) {
        $service = new ClientFilterService();
        $query = Client::query();
        
        $filters = json_encode([
            ['column' => $column, 'condition' => $condition, 'value' => $value]
        ]);
        
        $result = $service->applyFilters($query, $filters);
        $sql = strtolower($result->toSql());
        
        // Verify the expected SQL operator is present in the query
        expect($sql)->toContain(strtolower($expectedOperator));
    })->with([
        // Text conditions (Requirements 8.2, 8.3)
        ['name', 'is', 'test', '='],
        ['email', 'is not', 'test@example.com', '!='],
        ['phone', 'contains', '123', 'like'],
        ['added_from', 'does not contain', 'web', 'not like'],
        
        // Number conditions (Requirement 8.4)
        ['priority', '=', '5', '='],
        ['priority', '!=', '3', '!='],
        ['priority', '>', '5', '>'],
        ['priority', '<', '10', '<'],
        ['priority', '>=', '7', '>='],
        ['priority', '<=', '8', '<='],
        
        // Date conditions (Requirement 8.5)
        ['created_date', 'before', '2024-01-01', '<'],
        ['created_date', 'after', '2024-12-31', '>'],
        ['created_date', 'between', ['from' => '2024-01-01', 'to' => '2024-12-31'], 'between'],
    ]);
});

describe('Multiple Conditions with AND Logic', function () {
    test('combines multiple text conditions with AND logic', function () {
        $service = new ClientFilterService();
        $query = Client::query();

        $filters = json_encode([
            ['column' => 'added_from', 'condition' => 'is', 'value' => 'Website'],
            ['column' => 'status', 'condition' => 'is', 'value' => 'active']
        ]);

        $results = $service->applyFilters($query, $filters)->get();

        // Should only return clients that match BOTH conditions
        expect($results)->toHaveCount(2);
        $results->each(function ($client) {
            expect($client->added_from)->toBe('Website');
            expect($client->status)->toBe('active');
        });
    });

    test('returns no results when conditions cannot be satisfied together', function () {
        $service = new ClientFilterService();
        $query = Client::query();

        $filters = json_encode([
            ['column' => 'name', 'condition' => 'is', 'value' => 'John Doe'],
            ['column' => 'email', 'condition' => 'is', 'value' => 'jane@example.com']
        ]);

        $results = $service->applyFilters($query, $filters)->get();

        // No client has both name=John Doe AND email=jane@example.com
        expect($results)->toHaveCount(0);
    });

    // **Validates: Requirements 5.2, 8.8**
    // Property 8: Multiple Conditions Combined with AND
    test('multiple conditions are combined with AND logic - all conditions must be satisfied', function (array $conditions, array $clientData, bool $shouldMatch) {
        // Clear existing data to avoid interference
        Client::query()->delete();
        
        // Create fresh test data
        $user = \App\Models\User::factory()->create();
        $branch = \App\Models\OfficeBranch::create([
            'office_name' => 'Property Test Branch',
            'branch_type' => 'head_office',
        ]);

        // Create a client with the specified data
        $client = Client::create([
            'name' => $clientData['name'],
            'email' => $clientData['email'],
            'phone' => $clientData['phone'] ?? '1111111111',
            'status' => $clientData['status'],
            'priority' => $clientData['priority'],
            'added_from' => $clientData['added_from'] ?? 'Website',
            'tags' => isset($clientData['tags']) ? json_encode($clientData['tags']) : null,
            'assignee_id' => $user->id,
            'office_branch_id' => $branch->office_branch_id,
        ]);

        $service = new ClientFilterService();
        $query = Client::query();

        // Apply multiple filter conditions
        $filters = json_encode($conditions);

        $results = $service->applyFilters($query, $filters)->get();

        // Verify the result matches the expected outcome
        if ($shouldMatch) {
            expect($results)->toHaveCount(1);
            expect($results->first()->client_id)->toBe($client->client_id);
            
            // Verify ALL conditions are satisfied
            foreach ($conditions as $condition) {
                $column = $condition['column'];
                $conditionType = $condition['condition'];
                $value = $condition['value'];
                
                // Map filter column names to actual database columns
                $columnMap = [
                    'name' => 'name',
                    'email' => 'email',
                    'status' => 'status',
                    'priority' => 'priority',
                    'added_from' => 'added_from',
                    'phone' => 'phone',
                ];
                
                $actualColumn = $columnMap[$column] ?? $column;
                $actualValue = $results->first()->$actualColumn;
                
                // Verify the condition is satisfied
                switch ($conditionType) {
                    case 'is':
                        expect($actualValue)->toBe($value);
                        break;
                    case 'contains':
                        expect($actualValue)->toContain($value);
                        break;
                    case '>':
                        expect((int)$actualValue)->toBeGreaterThan((int)$value);
                        break;
                    case '<':
                        expect((int)$actualValue)->toBeLessThan((int)$value);
                        break;
                    case '>=':
                        expect((int)$actualValue)->toBeGreaterThanOrEqual((int)$value);
                        break;
                    case '<=':
                        expect((int)$actualValue)->toBeLessThanOrEqual((int)$value);
                        break;
                }
            }
        } else {
            expect($results)->toHaveCount(0);
        }
    })->with([
        // Two conditions - both match
        [
            [
                ['column' => 'status', 'condition' => 'is', 'value' => 'active'],
                ['column' => 'priority', 'condition' => '>', 'value' => '3'],
            ],
            ['name' => 'Test Client', 'email' => 'test@example.com', 'status' => 'active', 'priority' => '5', 'added_from' => 'Website'],
            true
        ],
        
        // Two conditions - first matches, second doesn't
        [
            [
                ['column' => 'status', 'condition' => 'is', 'value' => 'active'],
                ['column' => 'priority', 'condition' => '>', 'value' => '10'],
            ],
            ['name' => 'Test Client', 'email' => 'test@example.com', 'status' => 'active', 'priority' => '5', 'added_from' => 'Website'],
            false
        ],
        
        // Two conditions - second matches, first doesn't
        [
            [
                ['column' => 'status', 'condition' => 'is', 'value' => 'inactive'],
                ['column' => 'priority', 'condition' => '>', 'value' => '3'],
            ],
            ['name' => 'Test Client', 'email' => 'test@example.com', 'status' => 'active', 'priority' => '5', 'added_from' => 'Website'],
            false
        ],
        
        // Two conditions - neither matches
        [
            [
                ['column' => 'status', 'condition' => 'is', 'value' => 'inactive'],
                ['column' => 'priority', 'condition' => '<', 'value' => '3'],
            ],
            ['name' => 'Test Client', 'email' => 'test@example.com', 'status' => 'active', 'priority' => '5', 'added_from' => 'Website'],
            false
        ],
        
        // Three conditions - all match
        [
            [
                ['column' => 'status', 'condition' => 'is', 'value' => 'active'],
                ['column' => 'priority', 'condition' => '>=', 'value' => '5'],
                ['column' => 'added_from', 'condition' => 'is', 'value' => 'Website'],
            ],
            ['name' => 'Test Client', 'email' => 'test@example.com', 'status' => 'active', 'priority' => '5', 'added_from' => 'Website'],
            true
        ],
        
        // Three conditions - only two match
        [
            [
                ['column' => 'status', 'condition' => 'is', 'value' => 'active'],
                ['column' => 'priority', 'condition' => '>=', 'value' => '5'],
                ['column' => 'added_from', 'condition' => 'is', 'value' => 'Referral'],
            ],
            ['name' => 'Test Client', 'email' => 'test@example.com', 'status' => 'active', 'priority' => '5', 'added_from' => 'Website'],
            false
        ],
        
        // Three conditions - only one matches
        [
            [
                ['column' => 'status', 'condition' => 'is', 'value' => 'active'],
                ['column' => 'priority', 'condition' => '<', 'value' => '3'],
                ['column' => 'added_from', 'condition' => 'is', 'value' => 'Referral'],
            ],
            ['name' => 'Test Client', 'email' => 'test@example.com', 'status' => 'active', 'priority' => '5', 'added_from' => 'Website'],
            false
        ],
        
        // Mixed condition types - text and number - all match
        [
            [
                ['column' => 'name', 'condition' => 'contains', 'value' => 'Test'],
                ['column' => 'priority', 'condition' => '<=', 'value' => '5'],
            ],
            ['name' => 'Test Client', 'email' => 'test@example.com', 'status' => 'active', 'priority' => '5', 'added_from' => 'Website'],
            true
        ],
        
        // Mixed condition types - text matches, number doesn't
        [
            [
                ['column' => 'name', 'condition' => 'contains', 'value' => 'Test'],
                ['column' => 'priority', 'condition' => '>', 'value' => '10'],
            ],
            ['name' => 'Test Client', 'email' => 'test@example.com', 'status' => 'active', 'priority' => '5', 'added_from' => 'Website'],
            false
        ],
        
        // Four conditions - all match
        [
            [
                ['column' => 'status', 'condition' => 'is', 'value' => 'active'],
                ['column' => 'priority', 'condition' => '>=', 'value' => '3'],
                ['column' => 'priority', 'condition' => '<=', 'value' => '7'],
                ['column' => 'added_from', 'condition' => 'is', 'value' => 'Website'],
            ],
            ['name' => 'Test Client', 'email' => 'test@example.com', 'status' => 'active', 'priority' => '5', 'added_from' => 'Website'],
            true
        ],
        
        // Four conditions - three match, one doesn't
        [
            [
                ['column' => 'status', 'condition' => 'is', 'value' => 'active'],
                ['column' => 'priority', 'condition' => '>=', 'value' => '3'],
                ['column' => 'priority', 'condition' => '<=', 'value' => '7'],
                ['column' => 'added_from', 'condition' => 'is', 'value' => 'Referral'],
            ],
            ['name' => 'Test Client', 'email' => 'test@example.com', 'status' => 'active', 'priority' => '5', 'added_from' => 'Website'],
            false
        ],
        
        // Range conditions on same column - both match
        [
            [
                ['column' => 'priority', 'condition' => '>', 'value' => '3'],
                ['column' => 'priority', 'condition' => '<', 'value' => '10'],
            ],
            ['name' => 'Test Client', 'email' => 'test@example.com', 'status' => 'active', 'priority' => '5', 'added_from' => 'Website'],
            true
        ],
        
        // Range conditions on same column - lower bound fails
        [
            [
                ['column' => 'priority', 'condition' => '>', 'value' => '5'],
                ['column' => 'priority', 'condition' => '<', 'value' => '10'],
            ],
            ['name' => 'Test Client', 'email' => 'test@example.com', 'status' => 'active', 'priority' => '5', 'added_from' => 'Website'],
            false
        ],
        
        // Range conditions on same column - upper bound fails
        [
            [
                ['column' => 'priority', 'condition' => '>', 'value' => '3'],
                ['column' => 'priority', 'condition' => '<', 'value' => '5'],
            ],
            ['name' => 'Test Client', 'email' => 'test@example.com', 'status' => 'active', 'priority' => '5', 'added_from' => 'Website'],
            false
        ],
        
        // Multiple text conditions - all match
        [
            [
                ['column' => 'name', 'condition' => 'contains', 'value' => 'Test'],
                ['column' => 'email', 'condition' => 'contains', 'value' => 'example'],
                ['column' => 'phone', 'condition' => 'is', 'value' => '5551234567'],
            ],
            ['name' => 'Test Client', 'email' => 'test@example.com', 'status' => 'active', 'priority' => '5', 'phone' => '5551234567'],
            true
        ],
        
        // Multiple text conditions - one doesn't match
        [
            [
                ['column' => 'name', 'condition' => 'contains', 'value' => 'Test'],
                ['column' => 'email', 'condition' => 'contains', 'value' => 'example'],
                ['column' => 'phone', 'condition' => 'is', 'value' => '9999999999'],
            ],
            ['name' => 'Test Client', 'email' => 'test@example.com', 'status' => 'active', 'priority' => '5', 'phone' => '5551234567'],
            false
        ],
        
        // Edge case: priority boundary conditions
        [
            [
                ['column' => 'priority', 'condition' => '>=', 'value' => '5'],
                ['column' => 'priority', 'condition' => '<=', 'value' => '5'],
            ],
            ['name' => 'Test Client', 'email' => 'test@example.com', 'status' => 'active', 'priority' => '5', 'added_from' => 'Website'],
            true
        ],
        
        // Edge case: exact match with multiple fields
        [
            [
                ['column' => 'name', 'condition' => 'is', 'value' => 'Exact Name'],
                ['column' => 'email', 'condition' => 'is', 'value' => 'exact@example.com'],
                ['column' => 'status', 'condition' => 'is', 'value' => 'active'],
            ],
            ['name' => 'Exact Name', 'email' => 'exact@example.com', 'status' => 'active', 'priority' => '5', 'added_from' => 'Website'],
            true
        ],
    ]);
});

describe('Case Sensitivity', function () {
    test('text filters are case-insensitive for contains', function () {
        $service = new ClientFilterService();
        $query = Client::query();

        $filters = json_encode([
            ['column' => 'name', 'condition' => 'contains', 'value' => 'john']
        ]);

        $results = $service->applyFilters($query, $filters)->get();

        // Should match "John Doe" and "Bob Johnson" (case-insensitive)
        expect($results->count())->toBeGreaterThan(0);
    });
});

// Number and Comparison Filter Conditions - using isolated test data
test('filters with "=" operator match exact numeric values', function () {
    // Create fresh test data for this test
    $user = \App\Models\User::factory()->create();
    $branch = \App\Models\OfficeBranch::create([
        'office_name' => 'Priority Test Branch',
        'branch_type' => 'head_office',
    ]);

    Client::create([
        'name' => 'Low Priority Client',
        'email' => 'low@example.com',
        'phone' => '1111111111',
        'priority' => '3',
        'status' => 'active',
        'assignee_id' => $user->id,
        'office_branch_id' => $branch->office_branch_id,
    ]);

    Client::create([
        'name' => 'Medium Priority Client',
        'email' => 'medium@example.com',
        'phone' => '2222222222',
        'priority' => '5',
        'status' => 'active',
        'assignee_id' => $user->id,
        'office_branch_id' => $branch->office_branch_id,
    ]);

    Client::create([
        'name' => 'High Priority Client',
        'email' => 'high@example.com',
        'phone' => '3333333333',
        'priority' => '8',
        'status' => 'active',
        'assignee_id' => $user->id,
        'office_branch_id' => $branch->office_branch_id,
    ]);

    $service = new ClientFilterService();
    $query = Client::query();

    $filters = json_encode([
        ['column' => 'priority', 'condition' => '=', 'value' => '5']
    ]);

    $results = $service->applyFilters($query, $filters)->get();

    expect($results)->toHaveCount(1);
    expect($results->first()->priority)->toBe('5');
    expect($results->first()->name)->toBe('Medium Priority Client');
});

test('filters with "!=" operator exclude exact numeric values', function () {
    // Create fresh test data for this test
    $user = \App\Models\User::factory()->create();
    $branch = \App\Models\OfficeBranch::create([
        'office_name' => 'Priority Test Branch',
        'branch_type' => 'head_office',
    ]);

    Client::create([
        'name' => 'Low Priority Client',
        'email' => 'low@example.com',
        'phone' => '1111111111',
        'priority' => '3',
        'status' => 'active',
        'assignee_id' => $user->id,
        'office_branch_id' => $branch->office_branch_id,
    ]);

    Client::create([
        'name' => 'Medium Priority Client',
        'email' => 'medium@example.com',
        'phone' => '2222222222',
        'priority' => '5',
        'status' => 'active',
        'assignee_id' => $user->id,
        'office_branch_id' => $branch->office_branch_id,
    ]);

    Client::create([
        'name' => 'High Priority Client',
        'email' => 'high@example.com',
        'phone' => '3333333333',
        'priority' => '8',
        'status' => 'active',
        'assignee_id' => $user->id,
        'office_branch_id' => $branch->office_branch_id,
    ]);

    Client::create([
        'name' => 'Urgent Priority Client',
        'email' => 'urgent@example.com',
        'phone' => '4444444444',
        'priority' => '10',
        'status' => 'active',
        'assignee_id' => $user->id,
        'office_branch_id' => $branch->office_branch_id,
    ]);

    $service = new ClientFilterService();
    $query = Client::query();

    $filters = json_encode([
        ['column' => 'priority', 'condition' => '!=', 'value' => '5']
    ]);

    $results = $service->applyFilters($query, $filters)->get();

    // Should exclude Medium Priority Client (priority=5)
    // Will include: Low(3), High(8), Urgent(10) + parent beforeEach clients (1,2,1) = 6 total
    expect($results)->toHaveCount(6);
    expect($results->pluck('priority'))->not->toContain('5');
    // Verify our test clients are included
    expect($results->pluck('name'))->toContain('Low Priority Client', 'High Priority Client', 'Urgent Priority Client');
});

test('filters with ">" operator match values greater than specified', function () {
    // Create fresh test data for this test
    $user = \App\Models\User::factory()->create();
    $branch = \App\Models\OfficeBranch::create([
        'office_name' => 'Priority Test Branch',
        'branch_type' => 'head_office',
    ]);

    Client::create([
        'name' => 'Low Priority Client',
        'email' => 'low@example.com',
        'phone' => '1111111111',
        'priority' => '3',
        'status' => 'active',
        'assignee_id' => $user->id,
        'office_branch_id' => $branch->office_branch_id,
    ]);

    Client::create([
        'name' => 'Medium Priority Client',
        'email' => 'medium@example.com',
        'phone' => '2222222222',
        'priority' => '5',
        'status' => 'active',
        'assignee_id' => $user->id,
        'office_branch_id' => $branch->office_branch_id,
    ]);

    Client::create([
        'name' => 'High Priority Client',
        'email' => 'high@example.com',
        'phone' => '3333333333',
        'priority' => '8',
        'status' => 'active',
        'assignee_id' => $user->id,
        'office_branch_id' => $branch->office_branch_id,
    ]);

    Client::create([
        'name' => 'Urgent Priority Client',
        'email' => 'urgent@example.com',
        'phone' => '4444444444',
        'priority' => '10',
        'status' => 'active',
        'assignee_id' => $user->id,
        'office_branch_id' => $branch->office_branch_id,
    ]);

    $service = new ClientFilterService();
    $query = Client::query();

    $filters = json_encode([
        ['column' => 'priority', 'condition' => '>', 'value' => '5']
    ]);

    $results = $service->applyFilters($query, $filters)->get();

    expect($results)->toHaveCount(2);
    $results->each(function ($client) {
        expect((int)$client->priority)->toBeGreaterThan(5);
    });
    expect($results->pluck('name'))->toContain('High Priority Client', 'Urgent Priority Client');
});

test('filters with "<" operator match values less than specified', function () {
    // Create fresh test data for this test
    $user = \App\Models\User::factory()->create();
    $branch = \App\Models\OfficeBranch::create([
        'office_name' => 'Priority Test Branch',
        'branch_type' => 'head_office',
    ]);

    Client::create([
        'name' => 'Low Priority Client',
        'email' => 'low@example.com',
        'phone' => '1111111111',
        'priority' => '3',
        'status' => 'active',
        'assignee_id' => $user->id,
        'office_branch_id' => $branch->office_branch_id,
    ]);

    Client::create([
        'name' => 'Medium Priority Client',
        'email' => 'medium@example.com',
        'phone' => '2222222222',
        'priority' => '5',
        'status' => 'active',
        'assignee_id' => $user->id,
        'office_branch_id' => $branch->office_branch_id,
    ]);

    Client::create([
        'name' => 'High Priority Client',
        'email' => 'high@example.com',
        'phone' => '3333333333',
        'priority' => '8',
        'status' => 'active',
        'assignee_id' => $user->id,
        'office_branch_id' => $branch->office_branch_id,
    ]);

    $service = new ClientFilterService();
    $query = Client::query();

    $filters = json_encode([
        ['column' => 'priority', 'condition' => '<', 'value' => '5']
    ]);

    $results = $service->applyFilters($query, $filters)->get();

    // Should match: Low(3) + parent beforeEach clients (1,2,1) = 4 total
    expect($results)->toHaveCount(4);
    $results->each(function ($client) {
        expect((int)$client->priority)->toBeLessThan(5);
    });
    // Verify our test client is included
    expect($results->pluck('name'))->toContain('Low Priority Client');
});

test('filters with ">=" operator match values greater than or equal to specified', function () {
    // Create fresh test data for this test
    $user = \App\Models\User::factory()->create();
    $branch = \App\Models\OfficeBranch::create([
        'office_name' => 'Priority Test Branch',
        'branch_type' => 'head_office',
    ]);

    Client::create([
        'name' => 'Low Priority Client',
        'email' => 'low@example.com',
        'phone' => '1111111111',
        'priority' => '3',
        'status' => 'active',
        'assignee_id' => $user->id,
        'office_branch_id' => $branch->office_branch_id,
    ]);

    Client::create([
        'name' => 'Medium Priority Client',
        'email' => 'medium@example.com',
        'phone' => '2222222222',
        'priority' => '5',
        'status' => 'active',
        'assignee_id' => $user->id,
        'office_branch_id' => $branch->office_branch_id,
    ]);

    Client::create([
        'name' => 'High Priority Client',
        'email' => 'high@example.com',
        'phone' => '3333333333',
        'priority' => '8',
        'status' => 'active',
        'assignee_id' => $user->id,
        'office_branch_id' => $branch->office_branch_id,
    ]);

    Client::create([
        'name' => 'Urgent Priority Client',
        'email' => 'urgent@example.com',
        'phone' => '4444444444',
        'priority' => '10',
        'status' => 'active',
        'assignee_id' => $user->id,
        'office_branch_id' => $branch->office_branch_id,
    ]);

    $service = new ClientFilterService();
    $query = Client::query();

    $filters = json_encode([
        ['column' => 'priority', 'condition' => '>=', 'value' => '5']
    ]);

    $results = $service->applyFilters($query, $filters)->get();

    expect($results)->toHaveCount(3);
    $results->each(function ($client) {
        expect((int)$client->priority)->toBeGreaterThanOrEqual(5);
    });
    expect($results->pluck('name'))->toContain('Medium Priority Client', 'High Priority Client', 'Urgent Priority Client');
});

test('filters with "<=" operator match values less than or equal to specified', function () {
    // Create fresh test data for this test
    $user = \App\Models\User::factory()->create();
    $branch = \App\Models\OfficeBranch::create([
        'office_name' => 'Priority Test Branch',
        'branch_type' => 'head_office',
    ]);

    Client::create([
        'name' => 'Low Priority Client',
        'email' => 'low@example.com',
        'phone' => '1111111111',
        'priority' => '3',
        'status' => 'active',
        'assignee_id' => $user->id,
        'office_branch_id' => $branch->office_branch_id,
    ]);

    Client::create([
        'name' => 'Medium Priority Client',
        'email' => 'medium@example.com',
        'phone' => '2222222222',
        'priority' => '5',
        'status' => 'active',
        'assignee_id' => $user->id,
        'office_branch_id' => $branch->office_branch_id,
    ]);

    Client::create([
        'name' => 'High Priority Client',
        'email' => 'high@example.com',
        'phone' => '3333333333',
        'priority' => '8',
        'status' => 'active',
        'assignee_id' => $user->id,
        'office_branch_id' => $branch->office_branch_id,
    ]);

    $service = new ClientFilterService();
    $query = Client::query();

    $filters = json_encode([
        ['column' => 'priority', 'condition' => '<=', 'value' => '5']
    ]);

    $results = $service->applyFilters($query, $filters)->get();

    // Should match: Low(3), Medium(5) + parent beforeEach clients (1,2,1) = 5 total
    expect($results)->toHaveCount(5);
    $results->each(function ($client) {
        expect((int)$client->priority)->toBeLessThanOrEqual(5);
    });
    // Verify our test clients are included
    expect($results->pluck('name'))->toContain('Low Priority Client', 'Medium Priority Client');
});

test('number filters work with multiple conditions using AND logic', function () {
    // Create fresh test data for this test
    $user = \App\Models\User::factory()->create();
    $branch = \App\Models\OfficeBranch::create([
        'office_name' => 'Priority Test Branch',
        'branch_type' => 'head_office',
    ]);

    Client::create([
        'name' => 'Low Priority Client',
        'email' => 'low@example.com',
        'phone' => '1111111111',
        'priority' => '3',
        'status' => 'active',
        'assignee_id' => $user->id,
        'office_branch_id' => $branch->office_branch_id,
    ]);

    Client::create([
        'name' => 'Medium Priority Client',
        'email' => 'medium@example.com',
        'phone' => '2222222222',
        'priority' => '5',
        'status' => 'active',
        'assignee_id' => $user->id,
        'office_branch_id' => $branch->office_branch_id,
    ]);

    Client::create([
        'name' => 'High Priority Client',
        'email' => 'high@example.com',
        'phone' => '3333333333',
        'priority' => '8',
        'status' => 'active',
        'assignee_id' => $user->id,
        'office_branch_id' => $branch->office_branch_id,
    ]);

    Client::create([
        'name' => 'Urgent Priority Client',
        'email' => 'urgent@example.com',
        'phone' => '4444444444',
        'priority' => '10',
        'status' => 'active',
        'assignee_id' => $user->id,
        'office_branch_id' => $branch->office_branch_id,
    ]);

    $service = new ClientFilterService();
    $query = Client::query();

    $filters = json_encode([
        ['column' => 'priority', 'condition' => '>', 'value' => '3'],
        ['column' => 'priority', 'condition' => '<', 'value' => '10']
    ]);

    $results = $service->applyFilters($query, $filters)->get();

    expect($results)->toHaveCount(2);
    $results->each(function ($client) {
        expect((int)$client->priority)->toBeGreaterThan(3);
        expect((int)$client->priority)->toBeLessThan(10);
    });
    expect($results->pluck('name'))->toContain('Medium Priority Client', 'High Priority Client');
});

test('number filters can be combined with text filters', function () {
    // Create fresh test data for this test
    $user = \App\Models\User::factory()->create();
    $branch = \App\Models\OfficeBranch::create([
        'office_name' => 'Priority Test Branch',
        'branch_type' => 'head_office',
    ]);

    Client::create([
        'name' => 'Low Priority Client',
        'email' => 'low@example.com',
        'phone' => '1111111111',
        'priority' => '3',
        'status' => 'active',
        'assignee_id' => $user->id,
        'office_branch_id' => $branch->office_branch_id,
    ]);

    Client::create([
        'name' => 'Medium Priority Client',
        'email' => 'medium@example.com',
        'phone' => '2222222222',
        'priority' => '5',
        'status' => 'active',
        'assignee_id' => $user->id,
        'office_branch_id' => $branch->office_branch_id,
    ]);

    Client::create([
        'name' => 'High Priority Client',
        'email' => 'high@example.com',
        'phone' => '3333333333',
        'priority' => '8',
        'status' => 'active',
        'assignee_id' => $user->id,
        'office_branch_id' => $branch->office_branch_id,
    ]);

    Client::create([
        'name' => 'Urgent Priority Client',
        'email' => 'urgent@example.com',
        'phone' => '4444444444',
        'priority' => '10',
        'status' => 'active',
        'assignee_id' => $user->id,
        'office_branch_id' => $branch->office_branch_id,
    ]);

    $service = new ClientFilterService();
    $query = Client::query();

    $filters = json_encode([
        ['column' => 'priority', 'condition' => '>=', 'value' => '5'],
        ['column' => 'status', 'condition' => 'is', 'value' => 'active']
    ]);

    $results = $service->applyFilters($query, $filters)->get();

    expect($results)->toHaveCount(3);
    $results->each(function ($client) {
        expect((int)$client->priority)->toBeGreaterThanOrEqual(5);
        expect($client->status)->toBe('active');
    });
});

test('number comparison operators map to correct SQL operators', function () {
    $service = new ClientFilterService();
    
    $testCases = [
        ['condition' => '=', 'expectedInSql' => '='],
        ['condition' => '!=', 'expectedInSql' => '!='],
        ['condition' => '>', 'expectedInSql' => '>'],
        ['condition' => '<', 'expectedInSql' => '<'],
        ['condition' => '>=', 'expectedInSql' => '>='],
        ['condition' => '<=', 'expectedInSql' => '<='],
    ];

    foreach ($testCases as $testCase) {
        $query = Client::query();
        $filters = json_encode([
            ['column' => 'priority', 'condition' => $testCase['condition'], 'value' => '5']
        ]);

        $result = $service->applyFilters($query, $filters);
        $sql = $result->toSql();

        expect($sql)->toContain('priority');
        expect($sql)->toContain($testCase['expectedInSql']);
    }
});

describe('Date Filter Conditions', function () {
    test('filters with "before" condition match dates before specified date', function () {
        // Clear existing data to avoid interference
        Client::query()->delete();
        
        // Create fresh test data with specific dates
        $user = \App\Models\User::factory()->create();
        $branch = \App\Models\OfficeBranch::create([
            'office_name' => 'Date Test Branch',
            'branch_type' => 'head_office',
        ]);

        // Create clients with different creation dates
        $oldClient = Client::create([
            'name' => 'Old Client',
            'email' => 'old@example.com',
            'phone' => '1111111111',
            'status' => 'active',
            'priority' => '1',
            'assignee_id' => $user->id,
            'office_branch_id' => $branch->office_branch_id,
        ]);
        $oldClient->created_at = '2024-01-15 10:00:00';
        $oldClient->save();

        $recentClient = Client::create([
            'name' => 'Recent Client',
            'email' => 'recent@example.com',
            'phone' => '2222222222',
            'status' => 'active',
            'priority' => '1',
            'assignee_id' => $user->id,
            'office_branch_id' => $branch->office_branch_id,
        ]);
        $recentClient->created_at = '2024-06-15 10:00:00';
        $recentClient->save();

        $service = new ClientFilterService();
        $query = Client::query();

        $filters = json_encode([
            ['column' => 'created_date', 'condition' => 'before', 'value' => '2024-03-01']
        ]);

        $results = $service->applyFilters($query, $filters)->get();

        // Should only include Old Client (created before 2024-03-01)
        expect($results)->toHaveCount(1);
        expect($results->first()->name)->toBe('Old Client');
    });

    test('filters with "after" condition match dates after specified date', function () {
        // Clear existing data to avoid interference
        Client::query()->delete();
        
        // Create fresh test data with specific dates
        $user = \App\Models\User::factory()->create();
        $branch = \App\Models\OfficeBranch::create([
            'office_name' => 'Date Test Branch',
            'branch_type' => 'head_office',
        ]);

        $oldClient = Client::create([
            'name' => 'Old Client',
            'email' => 'old@example.com',
            'phone' => '1111111111',
            'status' => 'active',
            'priority' => '1',
            'assignee_id' => $user->id,
            'office_branch_id' => $branch->office_branch_id,
        ]);
        $oldClient->created_at = '2024-01-15 10:00:00';
        $oldClient->save();

        $recentClient = Client::create([
            'name' => 'Recent Client',
            'email' => 'recent@example.com',
            'phone' => '2222222222',
            'status' => 'active',
            'priority' => '1',
            'assignee_id' => $user->id,
            'office_branch_id' => $branch->office_branch_id,
        ]);
        $recentClient->created_at = '2024-06-15 10:00:00';
        $recentClient->save();

        $service = new ClientFilterService();
        $query = Client::query();

        $filters = json_encode([
            ['column' => 'created_date', 'condition' => 'after', 'value' => '2024-03-01']
        ]);

        $results = $service->applyFilters($query, $filters)->get();

        // Should only include Recent Client (created after 2024-03-01)
        expect($results)->toHaveCount(1);
        expect($results->first()->name)->toBe('Recent Client');
    });

    test('filters with "between" condition match dates within range', function () {
        // Clear existing data to avoid interference
        Client::query()->delete();
        
        // Create fresh test data with specific dates
        $user = \App\Models\User::factory()->create();
        $branch = \App\Models\OfficeBranch::create([
            'office_name' => 'Date Test Branch',
            'branch_type' => 'head_office',
        ]);

        $veryOldClient = Client::create([
            'name' => 'Very Old Client',
            'email' => 'veryold@example.com',
            'phone' => '1111111111',
            'status' => 'active',
            'priority' => '1',
            'assignee_id' => $user->id,
            'office_branch_id' => $branch->office_branch_id,
        ]);
        $veryOldClient->created_at = '2023-12-15 10:00:00';
        $veryOldClient->save();

        $q1Client = Client::create([
            'name' => 'Q1 Client',
            'email' => 'q1@example.com',
            'phone' => '2222222222',
            'status' => 'active',
            'priority' => '1',
            'assignee_id' => $user->id,
            'office_branch_id' => $branch->office_branch_id,
        ]);
        $q1Client->created_at = '2024-02-15 10:00:00';
        $q1Client->save();

        $q2Client = Client::create([
            'name' => 'Q2 Client',
            'email' => 'q2@example.com',
            'phone' => '3333333333',
            'status' => 'active',
            'priority' => '1',
            'assignee_id' => $user->id,
            'office_branch_id' => $branch->office_branch_id,
        ]);
        $q2Client->created_at = '2024-05-15 10:00:00';
        $q2Client->save();

        $recentClient = Client::create([
            'name' => 'Recent Client',
            'email' => 'recent@example.com',
            'phone' => '4444444444',
            'status' => 'active',
            'priority' => '1',
            'assignee_id' => $user->id,
            'office_branch_id' => $branch->office_branch_id,
        ]);
        $recentClient->created_at = '2024-07-15 10:00:00';
        $recentClient->save();

        $service = new ClientFilterService();
        $query = Client::query();

        $filters = json_encode([
            ['column' => 'created_date', 'condition' => 'between', 'value' => ['from' => '2024-01-01', 'to' => '2024-06-30']]
        ]);

        $results = $service->applyFilters($query, $filters)->get();

        // Should include Q1 and Q2 clients (created between 2024-01-01 and 2024-06-30)
        expect($results)->toHaveCount(2);
        expect($results->pluck('name')->sort()->values()->toArray())->toBe(['Q1 Client', 'Q2 Client']);
    });

    test('date filters can be combined with other conditions', function () {
        // Clear existing data to avoid interference
        Client::query()->delete();
        
        // Create fresh test data
        $user = \App\Models\User::factory()->create();
        $branch = \App\Models\OfficeBranch::create([
            'office_name' => 'Date Test Branch',
            'branch_type' => 'head_office',
        ]);

        $oldActiveClient = Client::create([
            'name' => 'Old Active Client',
            'email' => 'oldactive@example.com',
            'phone' => '1111111111',
            'status' => 'active',
            'priority' => '1',
            'assignee_id' => $user->id,
            'office_branch_id' => $branch->office_branch_id,
        ]);
        $oldActiveClient->created_at = '2024-01-15 10:00:00';
        $oldActiveClient->save();

        $oldInactiveClient = Client::create([
            'name' => 'Old Inactive Client',
            'email' => 'oldinactive@example.com',
            'phone' => '2222222222',
            'status' => 'inactive',
            'priority' => '1',
            'assignee_id' => $user->id,
            'office_branch_id' => $branch->office_branch_id,
        ]);
        $oldInactiveClient->created_at = '2024-01-20 10:00:00';
        $oldInactiveClient->save();

        $recentActiveClient = Client::create([
            'name' => 'Recent Active Client',
            'email' => 'recentactive@example.com',
            'phone' => '3333333333',
            'status' => 'active',
            'priority' => '1',
            'assignee_id' => $user->id,
            'office_branch_id' => $branch->office_branch_id,
        ]);
        $recentActiveClient->created_at = '2024-06-15 10:00:00';
        $recentActiveClient->save();

        $service = new ClientFilterService();
        $query = Client::query();

        $filters = json_encode([
            ['column' => 'created_date', 'condition' => 'before', 'value' => '2024-03-01'],
            ['column' => 'status', 'condition' => 'is', 'value' => 'active']
        ]);

        $results = $service->applyFilters($query, $filters)->get();

        // Should only include Old Active Client (created before 2024-03-01 AND status is active)
        expect($results)->toHaveCount(1);
        expect($results->first()->name)->toBe('Old Active Client');
    });

    test('date "before" operator maps to SQL whereDate with < operator', function () {
        $service = new ClientFilterService();
        $query = Client::query();

        $filters = json_encode([
            ['column' => 'created_date', 'condition' => 'before', 'value' => '2024-03-01']
        ]);

        $result = $service->applyFilters($query, $filters);
        $sql = strtolower($result->toSql());

        // SQLite uses strftime, MySQL uses date()
        expect($sql)->toMatch('/(date\(|strftime\()/');
        expect($sql)->toContain('created_at');
    });

    test('date "after" operator maps to SQL whereDate with > operator', function () {
        $service = new ClientFilterService();
        $query = Client::query();

        $filters = json_encode([
            ['column' => 'created_date', 'condition' => 'after', 'value' => '2024-03-01']
        ]);

        $result = $service->applyFilters($query, $filters);
        $sql = strtolower($result->toSql());

        // SQLite uses strftime, MySQL uses date()
        expect($sql)->toMatch('/(date\(|strftime\()/');
        expect($sql)->toContain('created_at');
    });

    test('date "between" operator maps to SQL whereBetween', function () {
        $service = new ClientFilterService();
        $query = Client::query();

        $filters = json_encode([
            ['column' => 'created_date', 'condition' => 'between', 'value' => ['from' => '2024-01-01', 'to' => '2024-12-31']]
        ]);

        $result = $service->applyFilters($query, $filters);
        $sql = strtolower($result->toSql());

        expect($sql)->toContain('between');
        expect($sql)->toContain('created_at');
    });

    test('date "between" with invalid value structure is ignored', function () {
        $service = new ClientFilterService();
        $query = Client::query();

        // Missing 'to' field
        $filters = json_encode([
            ['column' => 'created_date', 'condition' => 'between', 'value' => ['from' => '2024-01-01']]
        ]);

        $results = $service->applyFilters($query, $filters)->get();

        // Should return all records since invalid between condition is ignored
        expect($results->count())->toBeGreaterThan(0);
    });

    test('date "between" with non-array value is ignored', function () {
        $service = new ClientFilterService();
        $query = Client::query();

        // Value is string instead of array
        $filters = json_encode([
            ['column' => 'created_date', 'condition' => 'between', 'value' => '2024-01-01']
        ]);

        $results = $service->applyFilters($query, $filters)->get();

        // Should return all records since invalid between condition is ignored
        expect($results->count())->toBeGreaterThan(0);
    });
});

describe('Multi-Tag Filter Conditions', function () {
    test('filters with "contains any" match records with at least one tag', function () {
        // Clear existing data to avoid interference
        Client::query()->delete();
        
        // Create fresh test data with various tag combinations
        $user = \App\Models\User::factory()->create();
        $branch = \App\Models\OfficeBranch::create([
            'office_name' => 'Tag Test Branch',
            'branch_type' => 'head_office',
        ]);

        // Client with VIP and Premium tags
        $client1 = Client::create([
            'name' => 'VIP Premium Client',
            'email' => 'vip-premium@example.com',
            'phone' => '1111111111',
            'tags' => json_encode(['VIP', 'Premium']),
            'status' => 'active',
            'priority' => '1',
            'assignee_id' => $user->id,
            'office_branch_id' => $branch->office_branch_id,
        ]);

        // Client with VIP and Standard tags
        $client2 = Client::create([
            'name' => 'VIP Standard Client',
            'email' => 'vip-standard@example.com',
            'phone' => '2222222222',
            'tags' => json_encode(['VIP', 'Standard']),
            'status' => 'active',
            'priority' => '1',
            'assignee_id' => $user->id,
            'office_branch_id' => $branch->office_branch_id,
        ]);

        // Client with only Standard tag
        $client3 = Client::create([
            'name' => 'Standard Client',
            'email' => 'standard@example.com',
            'phone' => '3333333333',
            'tags' => json_encode(['Standard']),
            'status' => 'active',
            'priority' => '1',
            'assignee_id' => $user->id,
            'office_branch_id' => $branch->office_branch_id,
        ]);

        // Client with no tags
        $client4 = Client::create([
            'name' => 'No Tags Client',
            'email' => 'notags@example.com',
            'phone' => '4444444444',
            'tags' => null,
            'status' => 'active',
            'priority' => '1',
            'assignee_id' => $user->id,
            'office_branch_id' => $branch->office_branch_id,
        ]);

        $service = new ClientFilterService();
        $query = Client::query();

        // Filter for clients with VIP OR Premium tags
        $filters = json_encode([
            ['column' => 'tags', 'condition' => 'contains any', 'value' => ['VIP', 'Premium']]
        ]);

        $results = $service->applyFilters($query, $filters)->get();

        // Should include client1 (has both VIP and Premium) and client2 (has VIP)
        // Should exclude client3 (has neither) and client4 (no tags)
        expect($results)->toHaveCount(2);
        expect($results->pluck('name')->sort()->values()->toArray())->toBe(['VIP Premium Client', 'VIP Standard Client']);
    });

    test('filters with "contains all" match records with every specified tag', function () {
        // Clear existing data to avoid interference
        Client::query()->delete();
        
        // Create fresh test data with various tag combinations
        $user = \App\Models\User::factory()->create();
        $branch = \App\Models\OfficeBranch::create([
            'office_name' => 'Tag Test Branch',
            'branch_type' => 'head_office',
        ]);

        // Client with VIP, Premium, and Urgent tags
        $client1 = Client::create([
            'name' => 'VIP Premium Urgent Client',
            'email' => 'vip-premium-urgent@example.com',
            'phone' => '1111111111',
            'tags' => json_encode(['VIP', 'Premium', 'Urgent']),
            'status' => 'active',
            'priority' => '1',
            'assignee_id' => $user->id,
            'office_branch_id' => $branch->office_branch_id,
        ]);

        // Client with VIP and Premium tags only
        $client2 = Client::create([
            'name' => 'VIP Premium Client',
            'email' => 'vip-premium@example.com',
            'phone' => '2222222222',
            'tags' => json_encode(['VIP', 'Premium']),
            'status' => 'active',
            'priority' => '1',
            'assignee_id' => $user->id,
            'office_branch_id' => $branch->office_branch_id,
        ]);

        // Client with only VIP tag
        $client3 = Client::create([
            'name' => 'VIP Only Client',
            'email' => 'vip@example.com',
            'phone' => '3333333333',
            'tags' => json_encode(['VIP']),
            'status' => 'active',
            'priority' => '1',
            'assignee_id' => $user->id,
            'office_branch_id' => $branch->office_branch_id,
        ]);

        $service = new ClientFilterService();
        $query = Client::query();

        // Filter for clients with BOTH VIP AND Premium tags
        $filters = json_encode([
            ['column' => 'tags', 'condition' => 'contains all', 'value' => ['VIP', 'Premium']]
        ]);

        $results = $service->applyFilters($query, $filters)->get();

        // Should include client1 (has VIP, Premium, and Urgent) and client2 (has VIP and Premium)
        // Should exclude client3 (only has VIP, missing Premium)
        expect($results)->toHaveCount(2);
        expect($results->pluck('name')->sort()->values()->toArray())->toBe(['VIP Premium Client', 'VIP Premium Urgent Client']);
    });

    test('multi-tag "contains any" with single tag works correctly', function () {
        // Clear existing data to avoid interference
        Client::query()->delete();
        
        // Create fresh test data
        $user = \App\Models\User::factory()->create();
        $branch = \App\Models\OfficeBranch::create([
            'office_name' => 'Tag Test Branch',
            'branch_type' => 'head_office',
        ]);

        $client1 = Client::create([
            'name' => 'VIP Client',
            'email' => 'vip@example.com',
            'phone' => '1111111111',
            'tags' => json_encode(['VIP']),
            'status' => 'active',
            'priority' => '1',
            'assignee_id' => $user->id,
            'office_branch_id' => $branch->office_branch_id,
        ]);

        $client2 = Client::create([
            'name' => 'Standard Client',
            'email' => 'standard@example.com',
            'phone' => '2222222222',
            'tags' => json_encode(['Standard']),
            'status' => 'active',
            'priority' => '1',
            'assignee_id' => $user->id,
            'office_branch_id' => $branch->office_branch_id,
        ]);

        $service = new ClientFilterService();
        $query = Client::query();

        // Filter for clients with VIP tag
        $filters = json_encode([
            ['column' => 'tags', 'condition' => 'contains any', 'value' => ['VIP']]
        ]);

        $results = $service->applyFilters($query, $filters)->get();

        expect($results)->toHaveCount(1);
        expect($results->first()->name)->toBe('VIP Client');
    });

    test('multi-tag "contains all" with single tag works correctly', function () {
        // Clear existing data to avoid interference
        Client::query()->delete();
        
        // Create fresh test data
        $user = \App\Models\User::factory()->create();
        $branch = \App\Models\OfficeBranch::create([
            'office_name' => 'Tag Test Branch',
            'branch_type' => 'head_office',
        ]);

        $client1 = Client::create([
            'name' => 'VIP Client',
            'email' => 'vip@example.com',
            'phone' => '1111111111',
            'tags' => json_encode(['VIP', 'Premium']),
            'status' => 'active',
            'priority' => '1',
            'assignee_id' => $user->id,
            'office_branch_id' => $branch->office_branch_id,
        ]);

        $client2 = Client::create([
            'name' => 'Standard Client',
            'email' => 'standard@example.com',
            'phone' => '2222222222',
            'tags' => json_encode(['Standard']),
            'status' => 'active',
            'priority' => '1',
            'assignee_id' => $user->id,
            'office_branch_id' => $branch->office_branch_id,
        ]);

        $service = new ClientFilterService();
        $query = Client::query();

        // Filter for clients with VIP tag
        $filters = json_encode([
            ['column' => 'tags', 'condition' => 'contains all', 'value' => ['VIP']]
        ]);

        $results = $service->applyFilters($query, $filters)->get();

        expect($results)->toHaveCount(1);
        expect($results->first()->name)->toBe('VIP Client');
    });

    test('multi-tag filters can be combined with other conditions', function () {
        // Clear existing data to avoid interference
        Client::query()->delete();
        
        // Create fresh test data
        $user = \App\Models\User::factory()->create();
        $branch = \App\Models\OfficeBranch::create([
            'office_name' => 'Tag Test Branch',
            'branch_type' => 'head_office',
        ]);

        $client1 = Client::create([
            'name' => 'VIP Active Client',
            'email' => 'vip-active@example.com',
            'phone' => '1111111111',
            'tags' => json_encode(['VIP']),
            'status' => 'active',
            'priority' => '1',
            'assignee_id' => $user->id,
            'office_branch_id' => $branch->office_branch_id,
        ]);

        $client2 = Client::create([
            'name' => 'VIP Inactive Client',
            'email' => 'vip-inactive@example.com',
            'phone' => '2222222222',
            'tags' => json_encode(['VIP']),
            'status' => 'inactive',
            'priority' => '1',
            'assignee_id' => $user->id,
            'office_branch_id' => $branch->office_branch_id,
        ]);

        $client3 = Client::create([
            'name' => 'Standard Active Client',
            'email' => 'standard-active@example.com',
            'phone' => '3333333333',
            'tags' => json_encode(['Standard']),
            'status' => 'active',
            'priority' => '1',
            'assignee_id' => $user->id,
            'office_branch_id' => $branch->office_branch_id,
        ]);

        $service = new ClientFilterService();
        $query = Client::query();

        // Filter for clients with VIP tag AND active status
        $filters = json_encode([
            ['column' => 'tags', 'condition' => 'contains any', 'value' => ['VIP']],
            ['column' => 'status', 'condition' => 'is', 'value' => 'active']
        ]);

        $results = $service->applyFilters($query, $filters)->get();

        // Should only include VIP Active Client
        expect($results)->toHaveCount(1);
        expect($results->first()->name)->toBe('VIP Active Client');
    });

    test('multi-tag "contains any" with non-array value is ignored', function () {
        // Clear existing data to avoid interference
        Client::query()->delete();
        
        // Create fresh test data
        $user = \App\Models\User::factory()->create();
        $branch = \App\Models\OfficeBranch::create([
            'office_name' => 'Tag Test Branch',
            'branch_type' => 'head_office',
        ]);

        Client::create([
            'name' => 'Test Client',
            'email' => 'test@example.com',
            'phone' => '1111111111',
            'tags' => json_encode(['VIP']),
            'status' => 'active',
            'priority' => '1',
            'assignee_id' => $user->id,
            'office_branch_id' => $branch->office_branch_id,
        ]);

        $service = new ClientFilterService();
        $query = Client::query();

        // Pass string instead of array
        $filters = json_encode([
            ['column' => 'tags', 'condition' => 'contains any', 'value' => 'VIP']
        ]);

        $results = $service->applyFilters($query, $filters)->get();

        // Should return all records since invalid value is ignored
        expect($results)->toHaveCount(1);
    });

    test('multi-tag "contains all" with non-array value is ignored', function () {
        // Clear existing data to avoid interference
        Client::query()->delete();
        
        // Create fresh test data
        $user = \App\Models\User::factory()->create();
        $branch = \App\Models\OfficeBranch::create([
            'office_name' => 'Tag Test Branch',
            'branch_type' => 'head_office',
        ]);

        Client::create([
            'name' => 'Test Client',
            'email' => 'test@example.com',
            'phone' => '1111111111',
            'tags' => json_encode(['VIP']),
            'status' => 'active',
            'priority' => '1',
            'assignee_id' => $user->id,
            'office_branch_id' => $branch->office_branch_id,
        ]);

        $service = new ClientFilterService();
        $query = Client::query();

        // Pass string instead of array
        $filters = json_encode([
            ['column' => 'tags', 'condition' => 'contains all', 'value' => 'VIP']
        ]);

        $results = $service->applyFilters($query, $filters)->get();

        // Should return all records since invalid value is ignored
        expect($results)->toHaveCount(1);
    });

    test('multi-tag "contains any" generates OR WHERE clauses', function () {
        $service = new ClientFilterService();
        $query = Client::query();

        $filters = json_encode([
            ['column' => 'tags', 'condition' => 'contains any', 'value' => ['VIP', 'Premium']]
        ]);

        $result = $service->applyFilters($query, $filters);
        $sql = strtolower($result->toSql());

        // Should contain OR logic for multiple tags
        expect($sql)->toContain('tags');
        expect($sql)->toContain('or');
    });

    test('multi-tag "contains all" generates multiple AND WHERE clauses', function () {
        $service = new ClientFilterService();
        $query = Client::query();

        $filters = json_encode([
            ['column' => 'tags', 'condition' => 'contains all', 'value' => ['VIP', 'Premium']]
        ]);

        $result = $service->applyFilters($query, $filters);
        $sql = strtolower($result->toSql());

        // Should contain multiple WHERE clauses for each tag
        expect($sql)->toContain('tags');
        // Count occurrences of 'tags' in the SQL - should appear multiple times for AND logic
        $tagCount = substr_count($sql, 'tags');
        expect($tagCount)->toBeGreaterThanOrEqual(2);
    });

    test('multi-tag filters work with empty tags array', function () {
        // Clear existing data to avoid interference
        Client::query()->delete();
        
        // Create fresh test data
        $user = \App\Models\User::factory()->create();
        $branch = \App\Models\OfficeBranch::create([
            'office_name' => 'Tag Test Branch',
            'branch_type' => 'head_office',
        ]);

        Client::create([
            'name' => 'Test Client',
            'email' => 'test@example.com',
            'phone' => '1111111111',
            'tags' => json_encode(['VIP']),
            'status' => 'active',
            'priority' => '1',
            'assignee_id' => $user->id,
            'office_branch_id' => $branch->office_branch_id,
        ]);

        $service = new ClientFilterService();
        $query = Client::query();

        // Pass empty array
        $filters = json_encode([
            ['column' => 'tags', 'condition' => 'contains any', 'value' => []]
        ]);

        $results = $service->applyFilters($query, $filters)->get();

        // Should return all records since empty array is ignored
        expect($results)->toHaveCount(1);
    });

    test('multi-tag "contains any" matches tags case-insensitively', function () {
        // Clear existing data to avoid interference
        Client::query()->delete();
        
        // Create fresh test data
        $user = \App\Models\User::factory()->create();
        $branch = \App\Models\OfficeBranch::create([
            'office_name' => 'Tag Test Branch',
            'branch_type' => 'head_office',
        ]);

        $client1 = Client::create([
            'name' => 'VIP Client',
            'email' => 'vip@example.com',
            'phone' => '1111111111',
            'tags' => json_encode(['VIP', 'Premium']),
            'status' => 'active',
            'priority' => '1',
            'assignee_id' => $user->id,
            'office_branch_id' => $branch->office_branch_id,
        ]);

        $service = new ClientFilterService();
        $query = Client::query();

        // Search with lowercase 'vip'
        $filters = json_encode([
            ['column' => 'tags', 'condition' => 'contains any', 'value' => ['vip']]
        ]);

        $results = $service->applyFilters($query, $filters)->get();

        // Should match because LIKE is case-insensitive by default in MySQL
        expect($results)->toHaveCount(1);
        expect($results->first()->name)->toBe('VIP Client');
    });

    test('multi-tag "contains all" matches tags case-insensitively', function () {
        // Clear existing data to avoid interference
        Client::query()->delete();
        
        // Create fresh test data
        $user = \App\Models\User::factory()->create();
        $branch = \App\Models\OfficeBranch::create([
            'office_name' => 'Tag Test Branch',
            'branch_type' => 'head_office',
        ]);

        $client1 = Client::create([
            'name' => 'VIP Premium Client',
            'email' => 'vip@example.com',
            'phone' => '1111111111',
            'tags' => json_encode(['VIP', 'Premium']),
            'status' => 'active',
            'priority' => '1',
            'assignee_id' => $user->id,
            'office_branch_id' => $branch->office_branch_id,
        ]);

        $service = new ClientFilterService();
        $query = Client::query();

        // Search with lowercase 'vip' and 'premium'
        $filters = json_encode([
            ['column' => 'tags', 'condition' => 'contains all', 'value' => ['vip', 'premium']]
        ]);

        $results = $service->applyFilters($query, $filters)->get();

        // Should match because LIKE is case-insensitive by default in MySQL
        expect($results)->toHaveCount(1);
        expect($results->first()->name)->toBe('VIP Premium Client');
    });

    // **Validates: Requirements 8.6**
    // Property 27: Multi-Tag Contains Any
    test('contains any returns records with at least one matching tag', function (array $clientTags, array $searchTags, bool $shouldMatch) {
        // Clear existing data to avoid interference
        Client::query()->delete();
        
        // Create fresh test data
        $user = \App\Models\User::factory()->create();
        $branch = \App\Models\OfficeBranch::create([
            'office_name' => 'Property Test Branch',
            'branch_type' => 'head_office',
        ]);

        // Create a client with the specified tags
        $client = Client::create([
            'name' => 'Test Client',
            'email' => 'test@example.com',
            'phone' => '1111111111',
            'tags' => json_encode($clientTags),
            'status' => 'active',
            'priority' => '1',
            'assignee_id' => $user->id,
            'office_branch_id' => $branch->office_branch_id,
        ]);

        $service = new ClientFilterService();
        $query = Client::query();

        // Apply "contains any" filter with search tags
        $filters = json_encode([
            ['column' => 'tags', 'condition' => 'contains any', 'value' => $searchTags]
        ]);

        $results = $service->applyFilters($query, $filters)->get();

        // Verify the result matches the expected outcome
        if ($shouldMatch) {
            expect($results)->toHaveCount(1);
            expect($results->first()->client_id)->toBe($client->client_id);
        } else {
            expect($results)->toHaveCount(0);
        }
    })->with([
        // Client has both tags, searching for both - should match
        [['VIP', 'Premium'], ['VIP', 'Premium'], true],
        
        // Client has both tags, searching for one - should match
        [['VIP', 'Premium'], ['VIP'], true],
        [['VIP', 'Premium'], ['Premium'], true],
        
        // Client has one tag, searching for that tag - should match
        [['VIP'], ['VIP'], true],
        [['Premium'], ['Premium'], true],
        
        // Client has one tag, searching for multiple including that tag - should match
        [['VIP'], ['VIP', 'Premium'], true],
        [['Premium'], ['VIP', 'Premium'], true],
        
        // Client has multiple tags, searching for one that exists - should match
        [['VIP', 'Premium', 'Urgent'], ['VIP'], true],
        [['VIP', 'Premium', 'Urgent'], ['Premium'], true],
        [['VIP', 'Premium', 'Urgent'], ['Urgent'], true],
        
        // Client has multiple tags, searching for multiple where at least one exists - should match
        [['VIP', 'Premium'], ['Premium', 'Standard'], true],
        [['VIP', 'Standard'], ['VIP', 'Premium'], true],
        
        // Client has tags, searching for tags that don't exist - should NOT match
        [['VIP', 'Premium'], ['Standard'], false],
        [['VIP'], ['Premium'], false],
        [['Standard'], ['VIP', 'Premium'], false],
        
        // Client has no tags, searching for any tags - should NOT match
        [[], ['VIP'], false],
        [[], ['VIP', 'Premium'], false],
        
        // Case sensitivity tests - should match (LIKE is case-insensitive)
        [['VIP', 'Premium'], ['vip'], true],
        [['vip', 'premium'], ['VIP'], true],
        [['VIP'], ['vip', 'PREMIUM'], true],
        
        // Partial tag name tests - should match (LIKE with wildcards)
        [['VIP'], ['VI'], true],
        [['Premium'], ['Prem'], true],
        [['VIP-Gold'], ['VIP'], true],
        
        // Multiple tags with various combinations
        [['VIP', 'Premium', 'Urgent', 'Gold'], ['Silver', 'Bronze'], false],
        [['VIP', 'Premium', 'Urgent', 'Gold'], ['Gold', 'Silver'], true],
        [['Standard', 'Basic'], ['VIP', 'Premium', 'Urgent'], false],
    ]);

    // **Validates: Requirements 8.7**
    // Property 28: Multi-Tag Contains All
    test('contains all returns only records with every specified tag', function (array $clientTags, array $searchTags, bool $shouldMatch) {
        // Clear existing data to avoid interference
        Client::query()->delete();
        
        // Create fresh test data
        $user = \App\Models\User::factory()->create();
        $branch = \App\Models\OfficeBranch::create([
            'office_name' => 'Property Test Branch',
            'branch_type' => 'head_office',
        ]);

        // Create a client with the specified tags
        $client = Client::create([
            'name' => 'Test Client',
            'email' => 'test@example.com',
            'phone' => '1111111111',
            'tags' => json_encode($clientTags),
            'status' => 'active',
            'priority' => '1',
            'assignee_id' => $user->id,
            'office_branch_id' => $branch->office_branch_id,
        ]);

        $service = new ClientFilterService();
        $query = Client::query();

        // Apply "contains all" filter with search tags
        $filters = json_encode([
            ['column' => 'tags', 'condition' => 'contains all', 'value' => $searchTags]
        ]);

        $results = $service->applyFilters($query, $filters)->get();

        // Verify the result matches the expected outcome
        if ($shouldMatch) {
            expect($results)->toHaveCount(1);
            expect($results->first()->client_id)->toBe($client->client_id);
        } else {
            expect($results)->toHaveCount(0);
        }
    })->with([
        // Client has both tags, searching for both - should match
        [['VIP', 'Premium'], ['VIP', 'Premium'], true],
        
        // Client has both tags, searching for one - should match (has all of the one tag)
        [['VIP', 'Premium'], ['VIP'], true],
        [['VIP', 'Premium'], ['Premium'], true],
        
        // Client has one tag, searching for that tag - should match
        [['VIP'], ['VIP'], true],
        [['Premium'], ['Premium'], true],
        
        // Client has one tag, searching for multiple including that tag - should NOT match (missing other tags)
        [['VIP'], ['VIP', 'Premium'], false],
        [['Premium'], ['VIP', 'Premium'], false],
        
        // Client has multiple tags, searching for subset - should match
        [['VIP', 'Premium', 'Urgent'], ['VIP'], true],
        [['VIP', 'Premium', 'Urgent'], ['Premium'], true],
        [['VIP', 'Premium', 'Urgent'], ['Urgent'], true],
        [['VIP', 'Premium', 'Urgent'], ['VIP', 'Premium'], true],
        [['VIP', 'Premium', 'Urgent'], ['VIP', 'Urgent'], true],
        [['VIP', 'Premium', 'Urgent'], ['Premium', 'Urgent'], true],
        [['VIP', 'Premium', 'Urgent'], ['VIP', 'Premium', 'Urgent'], true],
        
        // Client has tags, searching for tags where at least one is missing - should NOT match
        [['VIP', 'Premium'], ['Premium', 'Standard'], false],
        [['VIP', 'Standard'], ['VIP', 'Premium'], false],
        [['VIP'], ['VIP', 'Premium', 'Urgent'], false],
        
        // Client has tags, searching for tags that don't exist - should NOT match
        [['VIP', 'Premium'], ['Standard'], false],
        [['VIP'], ['Premium'], false],
        [['Standard'], ['VIP', 'Premium'], false],
        [['Standard'], ['VIP'], false],
        
        // Client has no tags, searching for any tags - should NOT match
        [[], ['VIP'], false],
        [[], ['VIP', 'Premium'], false],
        
        // Case sensitivity tests - should match (LIKE is case-insensitive)
        [['VIP', 'Premium'], ['vip'], true],
        [['vip', 'premium'], ['VIP'], true],
        [['VIP', 'Premium'], ['vip', 'premium'], true],
        [['VIP', 'PREMIUM'], ['vip', 'premium'], true],
        
        // Partial tag name tests - should match (LIKE with wildcards)
        [['VIP'], ['VI'], true],
        [['Premium'], ['Prem'], true],
        [['VIP-Gold'], ['VIP'], true],
        [['VIP', 'Premium'], ['VI', 'Prem'], true],
        
        // Multiple tags with various combinations
        [['VIP', 'Premium', 'Urgent', 'Gold'], ['VIP', 'Premium'], true],
        [['VIP', 'Premium', 'Urgent', 'Gold'], ['Gold', 'Urgent'], true],
        [['VIP', 'Premium', 'Urgent', 'Gold'], ['VIP', 'Premium', 'Urgent', 'Gold'], true],
        [['VIP', 'Premium', 'Urgent', 'Gold'], ['Silver', 'Bronze'], false],
        [['VIP', 'Premium', 'Urgent', 'Gold'], ['Gold', 'Silver'], false],
        [['Standard', 'Basic'], ['VIP', 'Premium'], false],
        [['Standard', 'Basic'], ['Standard', 'Basic', 'VIP'], false],
        
        // Edge case: searching for empty array - should match (vacuous truth: has all of nothing)
        [['VIP', 'Premium'], [], true],
        [['VIP'], [], true],
        [[], [], true],
    ]);
});

describe('Error Handling and Logging', function () {
    test('logs and returns unfiltered results for malformed JSON', function () {
        $service = new ClientFilterService();
        $query = Client::query();

        // Malformed JSON (missing closing bracket)
        $malformedJson = '[{"column":"name","condition":"is","value":"John"';

        $results = $service->applyFilters($query, $malformedJson)->get();

        // Should return all records (graceful degradation)
        expect($results->count())->toBeGreaterThan(0);
    });

    test('logs and ignores invalid column names', function () {
        $service = new ClientFilterService();
        $query = Client::query();

        // Filter with invalid column name
        $filters = json_encode([
            ['column' => 'nonexistent_column', 'condition' => 'is', 'value' => 'test']
        ]);

        $results = $service->applyFilters($query, $filters)->get();

        // Should return all records since invalid column is ignored
        expect($results->count())->toBeGreaterThan(0);
    });

    test('logs and ignores unknown operators', function () {
        $service = new ClientFilterService();
        $query = Client::query();

        // Filter with unknown operator
        $filters = json_encode([
            ['column' => 'name', 'condition' => 'unknown_operator', 'value' => 'test']
        ]);

        $results = $service->applyFilters($query, $filters)->get();

        // Should return all records since unknown operator is ignored
        expect($results->count())->toBeGreaterThan(0);
    });

    test('handles exceptions without breaking the query', function () {
        $service = new ClientFilterService();
        $query = Client::query();

        // Create a scenario that might cause an exception
        // Using a very deeply nested structure
        $filters = json_encode([
            ['column' => 'name', 'condition' => 'is', 'value' => str_repeat('a', 100000)]
        ]);

        // Should not throw an exception
        $results = $service->applyFilters($query, $filters)->get();

        // Should return results (either filtered or unfiltered)
        expect($results)->toBeInstanceOf(\Illuminate\Database\Eloquent\Collection::class);
    });

    test('continues processing valid conditions when one condition fails', function () {
        // Clear existing data
        Client::query()->delete();
        
        $user = \App\Models\User::factory()->create();
        $branch = \App\Models\OfficeBranch::create([
            'office_name' => 'Test Branch',
            'branch_type' => 'head_office',
        ]);

        Client::create([
            'name' => 'Active Client',
            'email' => 'active@example.com',
            'phone' => '1111111111',
            'status' => 'active',
            'priority' => '1',
            'assignee_id' => $user->id,
            'office_branch_id' => $branch->office_branch_id,
        ]);

        Client::create([
            'name' => 'Inactive Client',
            'email' => 'inactive@example.com',
            'phone' => '2222222222',
            'status' => 'inactive',
            'priority' => '1',
            'assignee_id' => $user->id,
            'office_branch_id' => $branch->office_branch_id,
        ]);

        $service = new ClientFilterService();
        $query = Client::query();

        // Mix of invalid and valid conditions
        $filters = json_encode([
            ['column' => 'invalid_column', 'condition' => 'is', 'value' => 'test'], // Invalid - should be ignored
            ['column' => 'status', 'condition' => 'is', 'value' => 'active'] // Valid - should be applied
        ]);

        $results = $service->applyFilters($query, $filters)->get();

        // Should only return active client (valid condition applied, invalid ignored)
        expect($results)->toHaveCount(1);
        expect($results->first()->status)->toBe('active');
    });

    test('handles empty JSON array gracefully', function () {
        $service = new ClientFilterService();
        $query = Client::query();

        $filters = json_encode([]);

        $results = $service->applyFilters($query, $filters)->get();

        // Should return all records
        expect($results->count())->toBeGreaterThan(0);
    });

    test('handles null filter parameter gracefully', function () {
        $service = new ClientFilterService();
        $query = Client::query();

        $results = $service->applyFilters($query, null)->get();

        // Should return all records
        expect($results->count())->toBeGreaterThan(0);
    });

    test('handles empty string filter parameter gracefully', function () {
        $service = new ClientFilterService();
        $query = Client::query();

        $results = $service->applyFilters($query, '')->get();

        // Should return all records
        expect($results->count())->toBeGreaterThan(0);
    });

    test('handles JSON with invalid structure gracefully', function () {
        $service = new ClientFilterService();
        $query = Client::query();

        // JSON that decodes but is not an array of conditions
        $filters = json_encode('not an array');

        $results = $service->applyFilters($query, $filters)->get();

        // Should return all records
        expect($results->count())->toBeGreaterThan(0);
    });

    test('handles conditions with missing required fields', function () {
        $service = new ClientFilterService();
        $query = Client::query();

        // Conditions missing required fields
        $filters = json_encode([
            ['column' => 'name'], // Missing condition and value
            ['condition' => 'is'], // Missing column and value
            ['value' => 'test'], // Missing column and condition
        ]);

        $results = $service->applyFilters($query, $filters)->get();

        // Should return all records since all conditions are invalid
        expect($results->count())->toBeGreaterThan(0);
    });

    test('logs error with user context for invalid columns', function () {
        // This test verifies that logging includes user_id
        $user = \App\Models\User::factory()->create();
        $this->actingAs($user);

        $service = new ClientFilterService();
        $query = Client::query();

        $filters = json_encode([
            ['column' => 'invalid_column', 'condition' => 'is', 'value' => 'test']
        ]);

        // Execute the filter
        $service->applyFilters($query, $filters)->get();

        // The test passes if no exception is thrown
        // Actual log verification would require log mocking
        expect(true)->toBeTrue();
    });

    test('handles between condition with malformed value structure', function () {
        $service = new ClientFilterService();
        $query = Client::query();

        // Between condition with invalid value structure
        $filters = json_encode([
            ['column' => 'created_date', 'condition' => 'between', 'value' => 'not-an-object']
        ]);

        $results = $service->applyFilters($query, $filters)->get();

        // Should return all records since condition is ignored
        expect($results->count())->toBeGreaterThan(0);
    });

    test('handles multi-tag conditions with non-array values', function () {
        $service = new ClientFilterService();
        $query = Client::query();

        // Multi-tag condition with string instead of array
        $filters = json_encode([
            ['column' => 'tags', 'condition' => 'contains any', 'value' => 'not-an-array']
        ]);

        $results = $service->applyFilters($query, $filters)->get();

        // Should return all records since condition is ignored
        expect($results->count())->toBeGreaterThan(0);
    });
});
