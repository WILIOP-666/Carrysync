<?php

use App\Models\SavedFilter;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    // Create a test user
    $this->user = User::factory()->create([
        'role_id' => 1,
    ]);
});

describe('SavedFilterController - index()', function () {
    test('returns empty array when user has no saved filters', function () {
        $response = $this->actingAs($this->user)->getJson('/saved-filters');

        $response->assertStatus(200)
            ->assertJson([
                'filters' => [],
            ]);
    });

    test('returns only the authenticated user\'s saved filters', function () {
        // Create filters for the authenticated user
        $userFilter1 = SavedFilter::create([
            'user_id' => $this->user->id,
            'name' => 'My Filter 1',
            'filters' => json_encode([
                ['column' => 'name', 'condition' => 'contains', 'value' => 'John'],
            ]),
        ]);

        $userFilter2 = SavedFilter::create([
            'user_id' => $this->user->id,
            'name' => 'My Filter 2',
            'filters' => json_encode([
                ['column' => 'status', 'condition' => 'is', 'value' => 'active'],
            ]),
        ]);

        // Create a filter for another user
        $otherUser = User::factory()->create(['role_id' => 1]);
        SavedFilter::create([
            'user_id' => $otherUser->id,
            'name' => 'Other User Filter',
            'filters' => json_encode([
                ['column' => 'priority', 'condition' => '>', 'value' => '5'],
            ]),
        ]);

        $response = $this->actingAs($this->user)->getJson('/saved-filters');

        $response->assertStatus(200)
            ->assertJsonCount(2, 'filters')
            ->assertJsonFragment(['name' => 'My Filter 1'])
            ->assertJsonFragment(['name' => 'My Filter 2'])
            ->assertJsonMissing(['name' => 'Other User Filter']);
    });

    test('returns filters sorted by most recent first', function () {
        // Create filters with different timestamps
        $oldFilter = SavedFilter::create([
            'user_id' => $this->user->id,
            'name' => 'Old Filter',
            'filters' => json_encode([['column' => 'name', 'condition' => 'is', 'value' => 'test']]),
            'created_at' => now()->subDays(5),
        ]);

        $newFilter = SavedFilter::create([
            'user_id' => $this->user->id,
            'name' => 'New Filter',
            'filters' => json_encode([['column' => 'email', 'condition' => 'contains', 'value' => 'test']]),
            'created_at' => now(),
        ]);

        $response = $this->actingAs($this->user)->getJson('/saved-filters');

        $response->assertStatus(200);
        
        $filters = $response->json('filters');
        expect($filters[0]['name'])->toBe('New Filter');
        expect($filters[1]['name'])->toBe('Old Filter');
    });

    test('requires authentication', function () {
        $response = $this->getJson('/saved-filters');

        $response->assertStatus(401);
    });
});

describe('SavedFilterController - store()', function () {
    test('successfully creates a saved filter with valid data', function () {
        $filterData = [
            'name' => 'High Priority Clients',
            'filters' => json_encode([
                ['column' => 'priority', 'condition' => '>', 'value' => '5'],
                ['column' => 'status', 'condition' => 'is', 'value' => 'active'],
            ]),
        ];

        $response = $this->actingAs($this->user)->postJson('/saved-filters', $filterData);

        $response->assertStatus(201)
            ->assertJson([
                'success' => true,
                'message' => 'Filter saved successfully',
            ])
            ->assertJsonStructure([
                'success',
                'message',
                'filter' => ['id', 'user_id', 'name', 'filters', 'created_at', 'updated_at'],
            ]);

        $this->assertDatabaseHas('saved_filters', [
            'user_id' => $this->user->id,
            'name' => 'High Priority Clients',
        ]);
    });

    test('validates name is required', function () {
        $filterData = [
            'filters' => json_encode([
                ['column' => 'name', 'condition' => 'contains', 'value' => 'John'],
            ]),
        ];

        $response = $this->actingAs($this->user)->postJson('/saved-filters', $filterData);

        $response->assertStatus(422)
            ->assertJson([
                'success' => false,
                'message' => 'Validation failed',
            ])
            ->assertJsonValidationErrors(['name']);
    });

    test('validates name is a string', function () {
        $filterData = [
            'name' => 12345,
            'filters' => json_encode([
                ['column' => 'name', 'condition' => 'contains', 'value' => 'John'],
            ]),
        ];

        $response = $this->actingAs($this->user)->postJson('/saved-filters', $filterData);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['name']);
    });

    test('validates name max length is 255 characters', function () {
        $filterData = [
            'name' => str_repeat('a', 256),
            'filters' => json_encode([
                ['column' => 'name', 'condition' => 'contains', 'value' => 'John'],
            ]),
        ];

        $response = $this->actingAs($this->user)->postJson('/saved-filters', $filterData);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['name']);
    });

    test('validates filters is required', function () {
        $filterData = [
            'name' => 'Test Filter',
        ];

        $response = $this->actingAs($this->user)->postJson('/saved-filters', $filterData);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['filters']);
    });

    test('validates filters is valid JSON', function () {
        $filterData = [
            'name' => 'Test Filter',
            'filters' => 'not valid json',
        ];

        $response = $this->actingAs($this->user)->postJson('/saved-filters', $filterData);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['filters']);
    });

    test('validates filters max length is 10000 characters', function () {
        $filterData = [
            'name' => 'Test Filter',
            'filters' => str_repeat('a', 10001),
        ];

        $response = $this->actingAs($this->user)->postJson('/saved-filters', $filterData);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['filters']);
    });

    test('validates filters is an array', function () {
        $filterData = [
            'name' => 'Test Filter',
            'filters' => json_encode('not an array'),
        ];

        $response = $this->actingAs($this->user)->postJson('/saved-filters', $filterData);

        $response->assertStatus(422)
            ->assertJson([
                'success' => false,
                'errors' => [
                    'filters' => ['Filters must be a valid JSON array.'],
                ],
            ]);
    });

    test('validates maximum 10 filter conditions', function () {
        $conditions = [];
        for ($i = 0; $i < 11; $i++) {
            $conditions[] = ['column' => 'name', 'condition' => 'contains', 'value' => "test{$i}"];
        }

        $filterData = [
            'name' => 'Test Filter',
            'filters' => json_encode($conditions),
        ];

        $response = $this->actingAs($this->user)->postJson('/saved-filters', $filterData);

        $response->assertStatus(422)
            ->assertJson([
                'success' => false,
                'errors' => [
                    'filters' => ['Maximum 10 filter conditions allowed.'],
                ],
            ]);
    });

    test('validates each condition has required fields', function () {
        $filterData = [
            'name' => 'Test Filter',
            'filters' => json_encode([
                ['column' => 'name', 'condition' => 'contains'], // missing 'value'
            ]),
        ];

        $response = $this->actingAs($this->user)->postJson('/saved-filters', $filterData);

        $response->assertStatus(422)
            ->assertJson([
                'success' => false,
                'errors' => [
                    'filters' => ['Filter condition at index 0 is missing required fields.'],
                ],
            ]);
    });

    test('accepts complex filter structures', function () {
        $filterData = [
            'name' => 'Complex Filter',
            'filters' => json_encode([
                ['column' => 'name', 'condition' => 'contains', 'value' => 'John'],
                ['column' => 'priority', 'condition' => '>=', 'value' => '7'],
                ['column' => 'created_date', 'condition' => 'between', 'value' => ['from' => '2024-01-01', 'to' => '2024-12-31']],
                ['column' => 'tags', 'condition' => 'contains any', 'value' => ['VIP', 'Premium']],
            ]),
        ];

        $response = $this->actingAs($this->user)->postJson('/saved-filters', $filterData);

        $response->assertStatus(201)
            ->assertJson([
                'success' => true,
            ]);
    });

    test('requires authentication', function () {
        $filterData = [
            'name' => 'Test Filter',
            'filters' => json_encode([
                ['column' => 'name', 'condition' => 'contains', 'value' => 'John'],
            ]),
        ];

        $response = $this->postJson('/saved-filters', $filterData);

        $response->assertStatus(401);
    });
});

describe('SavedFilterController - destroy()', function () {
    test('successfully deletes user\'s own filter', function () {
        $filter = SavedFilter::create([
            'user_id' => $this->user->id,
            'name' => 'Test Filter',
            'filters' => json_encode([
                ['column' => 'name', 'condition' => 'contains', 'value' => 'John'],
            ]),
        ]);

        $response = $this->actingAs($this->user)->deleteJson("/saved-filters/{$filter->id}");

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'message' => 'Filter deleted successfully',
            ]);

        $this->assertDatabaseMissing('saved_filters', [
            'id' => $filter->id,
        ]);
    });

    test('returns 403 when trying to delete another user\'s filter', function () {
        $otherUser = User::factory()->create(['role_id' => 1]);
        $filter = SavedFilter::create([
            'user_id' => $otherUser->id,
            'name' => 'Other User Filter',
            'filters' => json_encode([
                ['column' => 'name', 'condition' => 'contains', 'value' => 'John'],
            ]),
        ]);

        $response = $this->actingAs($this->user)->deleteJson("/saved-filters/{$filter->id}");

        $response->assertStatus(403)
            ->assertJson([
                'success' => false,
                'message' => 'Unauthorized to delete this filter.',
            ]);

        // Filter should still exist
        $this->assertDatabaseHas('saved_filters', [
            'id' => $filter->id,
        ]);
    });

    test('returns 404 when filter does not exist', function () {
        $response = $this->actingAs($this->user)->deleteJson('/saved-filters/99999');

        $response->assertStatus(404)
            ->assertJson([
                'success' => false,
                'message' => 'Filter not found.',
            ]);
    });

    test('requires authentication', function () {
        $filter = SavedFilter::create([
            'user_id' => $this->user->id,
            'name' => 'Test Filter',
            'filters' => json_encode([
                ['column' => 'name', 'condition' => 'contains', 'value' => 'John'],
            ]),
        ]);

        $response = $this->deleteJson("/saved-filters/{$filter->id}");

        $response->assertStatus(401);
    });
});
