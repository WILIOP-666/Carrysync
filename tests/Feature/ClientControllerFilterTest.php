<?php

use App\Models\Client;
use App\Models\User;
use App\Models\OfficeBranch;
use App\Models\SavedFilter;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    // Create a test user
    $this->user = User::factory()->create([
        'role_id' => 1,
    ]);

    // Create a test office branch
    $this->branch = OfficeBranch::create([
        'office_name' => 'Test Branch',
        'branch_type' => 'head_office',
    ]);

    // Create test clients
    Client::create([
        'name' => 'John Doe',
        'email' => 'john@example.com',
        'phone' => '1234567890',
        'added_from' => 'Website',
        'status' => 'active',
        'priority' => '5',
        'tags' => json_encode(['VIP', 'Premium']),
        'assignee_id' => $this->user->id,
        'office_branch_id' => $this->branch->office_branch_id,
    ]);

    Client::create([
        'name' => 'Jane Smith',
        'email' => 'jane@example.com',
        'phone' => '0987654321',
        'added_from' => 'Referral',
        'status' => 'inactive',
        'priority' => '3',
        'tags' => json_encode(['Standard']),
        'assignee_id' => $this->user->id,
        'office_branch_id' => $this->branch->office_branch_id,
    ]);

    Client::create([
        'name' => 'Bob Johnson',
        'email' => 'bob@test.com',
        'phone' => '5555555555',
        'added_from' => 'Website',
        'status' => 'active',
        'priority' => '8',
        'tags' => json_encode(['VIP']),
        'assignee_id' => $this->user->id,
        'office_branch_id' => $this->branch->office_branch_id,
    ]);
});

describe('ClientController@index - Filter Parameter Handling', function () {
    test('returns all clients when no filters parameter is provided', function () {
        $response = $this->actingAs($this->user)->get('/clients');

        $response->assertStatus(200);
        
        $clients = $response->viewData('page')['props']['clients'];
        expect($clients)->toHaveCount(3);
    });

    test('applies filters when filters parameter is provided', function () {
        $filters = json_encode([
            ['column' => 'status', 'condition' => 'is', 'value' => 'active']
        ]);

        $response = $this->actingAs($this->user)->get('/clients?filters=' . urlencode($filters));

        $response->assertStatus(200);
        
        $clients = $response->viewData('page')['props']['clients'];
        expect($clients)->toHaveCount(2);
        
        // Verify all returned clients have status 'active'
        foreach ($clients as $client) {
            // Note: status is nested in the response structure
            expect($client['name'])->toBeIn(['John Doe', 'Bob Johnson']);
        }
    });

    test('applies multiple filter conditions with AND logic', function () {
        $filters = json_encode([
            ['column' => 'status', 'condition' => 'is', 'value' => 'active'],
            ['column' => 'priority', 'condition' => '>', 'value' => '5']
        ]);

        $response = $this->actingAs($this->user)->get('/clients?filters=' . urlencode($filters));

        $response->assertStatus(200);
        
        $clients = $response->viewData('page')['props']['clients'];
        expect($clients)->toHaveCount(1);
        expect($clients[0]['name'])->toBe('Bob Johnson');
        expect($clients[0]['priority'])->toBe('8');
    });

    test('handles text filter with contains condition', function () {
        $filters = json_encode([
            ['column' => 'name', 'condition' => 'contains', 'value' => 'John']
        ]);

        $response = $this->actingAs($this->user)->get('/clients?filters=' . urlencode($filters));

        $response->assertStatus(200);
        
        $clients = $response->viewData('page')['props']['clients'];
        expect($clients)->toHaveCount(2); // John Doe and Bob Johnson
    });

    test('handles empty filters parameter gracefully', function () {
        $response = $this->actingAs($this->user)->get('/clients?filters=');

        $response->assertStatus(200);
        
        $clients = $response->viewData('page')['props']['clients'];
        expect($clients)->toHaveCount(3); // Returns all clients
    });

    test('handles malformed JSON in filters parameter gracefully', function () {
        $response = $this->actingAs($this->user)->get('/clients?filters=not-valid-json');

        $response->assertStatus(200);
        
        $clients = $response->viewData('page')['props']['clients'];
        expect($clients)->toHaveCount(3); // Returns all clients (graceful degradation)
    });

    test('passes saved filters to the view', function () {
        // Create a saved filter for the user
        SavedFilter::create([
            'user_id' => $this->user->id,
            'name' => 'My Test Filter',
            'filters' => json_encode([
                ['column' => 'status', 'condition' => 'is', 'value' => 'active']
            ]),
        ]);

        $response = $this->actingAs($this->user)->get('/clients');

        $response->assertStatus(200);
        
        $savedFilters = $response->viewData('page')['props']['savedFilters'];
        expect($savedFilters)->toHaveCount(1);
        expect($savedFilters[0]['name'])->toBe('My Test Filter');
    });

    test('passes filter columns configuration to the view', function () {
        $response = $this->actingAs($this->user)->get('/clients');

        $response->assertStatus(200);
        
        $filterColumns = $response->viewData('page')['props']['filterColumns'];
        
        // Verify filter columns are present
        expect($filterColumns)->toBeArray();
        expect(count($filterColumns))->toBeGreaterThan(0);
        
        // Verify structure of filter columns
        $columnKeys = array_column($filterColumns, 'key');
        expect($columnKeys)->toContain('name', 'email', 'phone', 'status', 'priority', 'assignee', 'branch', 'tags');
        
        // Verify each column has required fields
        foreach ($filterColumns as $column) {
            expect($column)->toHaveKeys(['key', 'label', 'type']);
        }
    });

    test('filter columns include options for select and multi-tag types', function () {
        $response = $this->actingAs($this->user)->get('/clients');

        $response->assertStatus(200);
        
        $filterColumns = $response->viewData('page')['props']['filterColumns'];
        
        // Find status column (select type)
        $statusColumn = collect($filterColumns)->firstWhere('key', 'status');
        expect($statusColumn)->not->toBeNull();
        expect($statusColumn['type'])->toBe('select');
        expect($statusColumn)->toHaveKey('options');
        
        // Find assignee column (select type)
        $assigneeColumn = collect($filterColumns)->firstWhere('key', 'assignee');
        expect($assigneeColumn)->not->toBeNull();
        expect($assigneeColumn['type'])->toBe('select');
        expect($assigneeColumn)->toHaveKey('options');
        expect($assigneeColumn['options'])->toBeArray();
        
        // Find tags column (multi-tag type)
        $tagsColumn = collect($filterColumns)->firstWhere('key', 'tags');
        expect($tagsColumn)->not->toBeNull();
        expect($tagsColumn['type'])->toBe('multi-tag');
        expect($tagsColumn)->toHaveKey('options');
    });

    test('filter columns populate assignee options from database', function () {
        // Create additional users
        User::factory()->create(['role_id' => 1, 'name' => 'Alice Admin']);
        User::factory()->create(['role_id' => 1, 'name' => 'Bob Manager']);

        $response = $this->actingAs($this->user)->get('/clients');

        $response->assertStatus(200);
        
        $filterColumns = $response->viewData('page')['props']['filterColumns'];
        $assigneeColumn = collect($filterColumns)->firstWhere('key', 'assignee');
        
        expect($assigneeColumn['options'])->toBeArray();
        expect(count($assigneeColumn['options']))->toBeGreaterThanOrEqual(3); // At least 3 users
        
        // Verify option structure
        foreach ($assigneeColumn['options'] as $option) {
            expect($option)->toHaveKeys(['value', 'label']);
        }
    });

    test('filter columns populate branch options from active branches only', function () {
        // Create additional branches
        OfficeBranch::create([
            'office_name' => 'Active Branch',
            'branch_type' => 'branch',
            'is_active' => true,
        ]);
        
        OfficeBranch::create([
            'office_name' => 'Inactive Branch',
            'branch_type' => 'branch',
            'is_active' => false,
        ]);

        $response = $this->actingAs($this->user)->get('/clients');

        $response->assertStatus(200);
        
        $filterColumns = $response->viewData('page')['props']['filterColumns'];
        $branchColumn = collect($filterColumns)->firstWhere('key', 'branch');
        
        expect($branchColumn['options'])->toBeArray();
        
        // Verify only active branches are included
        $branchNames = array_column($branchColumn['options'], 'label');
        expect($branchNames)->toContain('Test Branch', 'Active Branch');
        expect($branchNames)->not->toContain('Inactive Branch');
    });

    test('filter columns populate tag options from existing client tags', function () {
        $response = $this->actingAs($this->user)->get('/clients');

        $response->assertStatus(200);
        
        $filterColumns = $response->viewData('page')['props']['filterColumns'];
        $tagsColumn = collect($filterColumns)->firstWhere('key', 'tags');
        
        expect($tagsColumn['options'])->toBeArray();
        
        // Verify tags from test data are present
        $tagValues = array_column($tagsColumn['options'], 'value');
        expect($tagValues)->toContain('VIP', 'Premium', 'Standard');
    });

    test('requires authentication to access clients index', function () {
        $response = $this->get('/clients');

        $response->assertStatus(302); // Redirect to login
        $response->assertRedirect('/login');
    });
});
