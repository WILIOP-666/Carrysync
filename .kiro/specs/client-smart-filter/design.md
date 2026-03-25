# Design Document: Client Smart Filter

## Overview

The Client Smart Filter system enables users to dynamically filter client data using multiple conditions with a flexible, type-aware UI. The system consists of three main layers:

1. **Frontend Layer (React/TypeScript)**: A filter panel component that adapts its UI based on column types, manages filter state, and provides visual feedback
2. **Backend Layer (Laravel)**: A query builder service that translates filter configurations into optimized SQL queries
3. **Persistence Layer (MySQL)**: A saved_filters table for storing and retrieving user-defined filter configurations

The design follows the existing Interlace CRM architecture pattern: Laravel + Inertia.js + React, with no separate REST API. All data flows through Inertia's page props system, and filter state persists in both the URL (for shareability) and the database (for reusability).

### Key Design Principles

- **Type-Aware UI**: Filter inputs dynamically adapt based on column data types (text, number, date, select, multi-tag)
- **Progressive Enhancement**: Start with basic filtering, then add complexity (multiple conditions, saved filters)
- **Performance First**: Use database indexes and optimized query patterns to handle large datasets
- **User Feedback**: Provide immediate visual feedback for filter state changes (badges, highlights, validation)
- **Shareability**: Encode filter state in URL for bookmarking and sharing filtered views

## Architecture

### System Context

```
┌─────────────────────────────────────────────────────────────────┐
│                         Browser                                 │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Client Index Page (pages/clients/index.tsx)             │  │
│  │                                                           │  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │  FilterPanel Component                             │  │  │
│  │  │  - Column selector                                 │  │  │
│  │  │  - Condition selector (type-aware)                 │  │  │
│  │  │  - Value input (type-aware)                        │  │  │
│  │  │  - Filter badges                                   │  │  │
│  │  │  - Saved filters dropdown                          │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  │                                                           │  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │  TableClient Component                             │  │  │
│  │  │  - Displays filtered results                       │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────────┘  │
│                          │                                      │
│                          │ Inertia.js (router.get)              │
└──────────────────────────┼──────────────────────────────────────┘
                           │
┌──────────────────────────┼──────────────────────────────────────┐
│                   Laravel Backend                               │
│                          │                                      │
│  ┌───────────────────────▼──────────────────────────────────┐  │
│  │  ClientController@index                                  │  │
│  │  - Receives filter JSON from query params                │  │
│  │  - Delegates to FilterService                            │  │
│  └───────────────────────┬──────────────────────────────────┘  │
│                          │                                      │
│  ┌───────────────────────▼──────────────────────────────────┐  │
│  │  ClientFilterService                                     │  │
│  │  - Parses filter JSON                                    │  │
│  │  - Builds Eloquent query                                 │  │
│  │  - Applies conditions based on column types              │  │
│  └───────────────────────┬──────────────────────────────────┘  │
│                          │                                      │
│  ┌───────────────────────▼──────────────────────────────────┐  │
│  │  Client Model + Database                                 │  │
│  │  - Executes optimized SQL query                          │  │
│  │  - Returns filtered results                              │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  SavedFilterController                                   │  │
│  │  - store(): Save filter configuration                    │  │
│  │  - index(): List user's saved filters                    │  │
│  │  - destroy(): Delete saved filter                        │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

### Data Flow

**Applying Filters:**
1. User configures filters in FilterPanel component
2. User clicks "Apply" button
3. FilterPanel serializes filter conditions to JSON
4. FilterPanel encodes JSON and updates URL query parameter
5. Inertia.js sends GET request to `/clients?filters=<encoded_json>`
6. ClientController receives request, extracts filters parameter
7. ClientFilterService parses JSON and builds Eloquent query
8. Query executes against database with appropriate WHERE clauses
9. Filtered results returned via Inertia props
10. TableClient component re-renders with filtered data
11. FilterPanel displays filter badges for active conditions

**Saving Filters:**
1. User clicks "Save Filter" button
2. Modal prompts for filter name
3. User enters name and confirms
4. POST request to `/saved-filters` with name and filter JSON
5. SavedFilterController stores record in saved_filters table
6. Success notification displayed
7. Saved filters dropdown refreshes

**Loading Saved Filters:**
1. User selects saved filter from dropdown
2. FilterPanel loads filter configuration from saved filter data
3. Automatically triggers "Apply" flow (steps 3-11 above)

## Components and Interfaces

### Frontend Components

#### 1. FilterPanel Component

**Location:** `resources/js/components/client/filterPanel.tsx`

**Purpose:** Main UI component for configuring and managing filters

**Props Interface:**
```typescript
interface FilterPanelProps {
    // Available filter columns with metadata
    columns: FilterColumn[];
    
    // Current active filters (from URL or saved filter)
    initialFilters?: FilterCondition[];
    
    // User's saved filters
    savedFilters: SavedFilter[];
    
    // Callback when filters are applied
    onApply: (filters: FilterCondition[]) => void;
    
    // Callback when filters are reset
    onReset: () => void;
    
    // Callback when a saved filter is selected
    onLoadSavedFilter: (filterId: number) => void;
}

interface FilterColumn {
    key: string;           // Database column name
    label: string;         // Display name
    type: ColumnType;      // Data type
    options?: SelectOption[]; // For select/multi-select columns
}

type ColumnType = 'text' | 'number' | 'date' | 'select' | 'multi-tag';

interface FilterCondition {
    column: string;
    condition: string;
    value: string | string[] | DateRange;
}

interface DateRange {
    from: string;
    to: string;
}

interface SavedFilter {
    id: number;
    name: string;
    filters: FilterCondition[];
    created_at: string;
}
```

**State Management:**
```typescript
const [conditions, setConditions] = useState<FilterCondition[]>([]);
const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
const [showSaveModal, setShowSaveModal] = useState(false);
const [validationErrors, setValidationErrors] = useState<Record<number, string>>({});
```

**Key Methods:**
- `addCondition()`: Adds a new empty filter condition row
- `removeCondition(index)`: Removes a specific condition
- `updateCondition(index, field, value)`: Updates a condition field
- `validateConditions()`: Validates all conditions before applying
- `applyFilters()`: Serializes and applies filters
- `resetFilters()`: Clears all conditions
- `saveFilter(name)`: Saves current configuration
- `loadSavedFilter(id)`: Loads a saved filter configuration

#### 2. FilterConditionRow Component

**Location:** `resources/js/components/client/filterConditionRow.tsx`

**Purpose:** Single row for configuring one filter condition

**Props Interface:**
```typescript
interface FilterConditionRowProps {
    condition: FilterCondition;
    columns: FilterColumn[];
    index: number;
    onChange: (index: number, field: string, value: any) => void;
    onRemove: (index: number) => void;
    showRemove: boolean;
    validationError?: string;
}
```

**Rendering Logic:**
- Column dropdown always visible
- Condition dropdown enabled after column selected
- Value input type determined by column type:
  - Text columns → Text input
  - Number columns → Number input
  - Date columns → Date picker (single or range based on condition)
  - Select columns → Dropdown
  - Multi-tag columns → Multi-select dropdown

#### 3. FilterBadge Component

**Location:** `resources/js/components/client/filterBadge.tsx`

**Purpose:** Visual indicator for active filter conditions

**Props Interface:**
```typescript
interface FilterBadgeProps {
    condition: FilterCondition;
    columnLabel: string;
    onRemove: () => void;
}
```

**Display Format:**
- Text: "Name: contains John"
- Number: "Priority: > 5"
- Date: "Created Date: after 2024-01-01"
- Select: "Status: is Active"
- Multi-tag: "Tags: contains any [VIP, Urgent]"

#### 4. SaveFilterModal Component

**Location:** `resources/js/components/client/saveFilterModal.tsx`

**Purpose:** Modal for naming and saving filter configurations

**Props Interface:**
```typescript
interface SaveFilterModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSave: (name: string) => void;
}
```

### Backend Components

#### 1. ClientFilterService

**Location:** `app/Services/ClientFilterService.php`

**Purpose:** Translates filter JSON into Eloquent queries

**Public Methods:**
```php
class ClientFilterService
{
    /**
     * Apply filters to a query builder instance
     * 
     * @param Builder $query
     * @param string|null $filtersJson
     * @return Builder
     */
    public function applyFilters(Builder $query, ?string $filtersJson): Builder;
    
    /**
     * Parse and validate filter JSON
     * 
     * @param string $filtersJson
     * @return array
     */
    private function parseFilters(string $filtersJson): array;
    
    /**
     * Apply a single filter condition
     * 
     * @param Builder $query
     * @param array $condition
     * @return Builder
     */
    private function applyCondition(Builder $query, array $condition): Builder;
    
    /**
     * Get the database column name for a filter key
     * 
     * @param string $key
     * @return string|null
     */
    private function getColumnName(string $key): ?string;
    
    /**
     * Validate a filter condition
     * 
     * @param array $condition
     * @return bool
     */
    private function validateCondition(array $condition): bool;
}
```

**Column Mapping:**
```php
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
```

**Condition Handlers:**
- Text conditions: `is`, `is not`, `contains`, `does not contain`
- Number conditions: `=`, `!=`, `>`, `<`, `>=`, `<=`
- Date conditions: `before`, `after`, `between`
- Select conditions: `is`, `is not`
- Multi-tag conditions: `contains any`, `contains all`

#### 2. SavedFilterController

**Location:** `app/Http/Controllers/SavedFilterController.php`

**Purpose:** CRUD operations for saved filters

**Methods:**
```php
class SavedFilterController extends Controller
{
    /**
     * List all saved filters for the authenticated user
     * 
     * @return JsonResponse
     */
    public function index(): JsonResponse;
    
    /**
     * Store a new saved filter
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function store(Request $request): JsonResponse;
    
    /**
     * Delete a saved filter
     * 
     * @param int $id
     * @return JsonResponse
     */
    public function destroy(int $id): JsonResponse;
}
```

**Validation Rules (store):**
```php
$request->validate([
    'name' => 'required|string|max:255',
    'filters' => 'required|json',
]);
```

#### 3. SavedFilter Model

**Location:** `app/Models/SavedFilter.php`

**Purpose:** Eloquent model for saved_filters table

```php
class SavedFilter extends Model
{
    protected $fillable = ['user_id', 'name', 'filters'];
    
    protected $casts = [
        'filters' => 'array',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];
    
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
    
    public function scopeForUser($query, int $userId)
    {
        return $query->where('user_id', $userId)
                     ->orderBy('created_at', 'desc');
    }
}
```

### API Endpoints

#### GET /clients

**Purpose:** Retrieve filtered client list

**Query Parameters:**
- `filters` (optional): URL-encoded JSON string of filter conditions

**Example Request:**
```
GET /clients?filters=%5B%7B%22column%22%3A%22name%22%2C%22condition%22%3A%22contains%22%2C%22value%22%3A%22John%22%7D%5D
```

**Decoded filters:**
```json
[
  {
    "column": "name",
    "condition": "contains",
    "value": "John"
  }
]
```

**Response:** Inertia page render with filtered clients

#### POST /saved-filters

**Purpose:** Save a filter configuration

**Request Body:**
```json
{
  "name": "High Priority Clients",
  "filters": [
    {
      "column": "priority",
      "condition": ">",
      "value": "5"
    },
    {
      "column": "status",
      "condition": "is",
      "value": "active"
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Filter saved successfully",
  "filter": {
    "id": 123,
    "name": "High Priority Clients",
    "filters": [...],
    "created_at": "2024-01-15T10:30:00Z"
  }
}
```

#### GET /saved-filters

**Purpose:** Retrieve user's saved filters

**Response:**
```json
{
  "filters": [
    {
      "id": 123,
      "name": "High Priority Clients",
      "filters": [...],
      "created_at": "2024-01-15T10:30:00Z"
    }
  ]
}
```

#### DELETE /saved-filters/{id}

**Purpose:** Delete a saved filter

**Response:**
```json
{
  "success": true,
  "message": "Filter deleted successfully"
}
```

## Data Models

### Database Schema

#### saved_filters Table

**Migration:** `database/migrations/YYYY_MM_DD_create_saved_filters_table.php`

```php
Schema::create('saved_filters', function (Blueprint $table) {
    $table->id();
    $table->foreignId('user_id')->constrained()->onDelete('cascade');
    $table->string('name');
    $table->json('filters');
    $table->timestamps();
    
    $table->index(['user_id', 'created_at']);
});
```

**Columns:**
- `id`: Primary key
- `user_id`: Foreign key to users table (who created this filter)
- `name`: Human-readable filter name
- `filters`: JSON array of filter conditions
- `created_at`: Timestamp
- `updated_at`: Timestamp

**Indexes:**
- Composite index on `(user_id, created_at)` for efficient retrieval of user's filters sorted by date

### Filter JSON Structure

**Single Condition (Text):**
```json
{
  "column": "name",
  "condition": "contains",
  "value": "John"
}
```

**Single Condition (Number):**
```json
{
  "column": "priority",
  "condition": ">",
  "value": "5"
}
```

**Single Condition (Date Range):**
```json
{
  "column": "created_date",
  "condition": "between",
  "value": {
    "from": "2024-01-01",
    "to": "2024-12-31"
  }
}
```

**Single Condition (Multi-tag):**
```json
{
  "column": "tags",
  "condition": "contains any",
  "value": ["VIP", "Urgent"]
}
```

**Multiple Conditions (Combined with AND):**
```json
[
  {
    "column": "status",
    "condition": "is",
    "value": "active"
  },
  {
    "column": "priority",
    "condition": ">=",
    "value": "7"
  },
  {
    "column": "tags",
    "condition": "contains any",
    "value": ["VIP", "Premium"]
  }
]
```

### Type Definitions

**TypeScript (Frontend):**

```typescript
// resources/js/types/filter.ts

export type ColumnType = 'text' | 'number' | 'date' | 'select' | 'multi-tag';

export interface FilterColumn {
    key: string;
    label: string;
    type: ColumnType;
    options?: SelectOption[];
}

export interface SelectOption {
    value: string;
    label: string;
}

export interface FilterCondition {
    column: string;
    condition: string;
    value: string | string[] | DateRange;
}

export interface DateRange {
    from: string;
    to: string;
}

export interface SavedFilter {
    id: number;
    name: string;
    filters: FilterCondition[];
    created_at: string;
    updated_at: string;
}

export const FILTER_COLUMNS: FilterColumn[] = [
    { key: 'name', label: 'Name', type: 'text' },
    { key: 'email', label: 'Email', type: 'text' },
    { key: 'phone', label: 'Phone', type: 'text' },
    { key: 'added_from', label: 'Added From', type: 'text' },
    { key: 'priority', label: 'Priority', type: 'number' },
    { key: 'created_date', label: 'Created Date', type: 'date' },
    { key: 'status', label: 'Status', type: 'select', options: [] }, // Populated from backend
    { key: 'assignee', label: 'Assignee', type: 'select', options: [] }, // Populated from backend
    { key: 'branch', label: 'Branch', type: 'select', options: [] }, // Populated from backend
    { key: 'tags', label: 'Tags', type: 'multi-tag', options: [] }, // Populated from backend
];

export const CONDITION_OPERATORS: Record<ColumnType, string[]> = {
    text: ['is', 'is not', 'contains', 'does not contain'],
    number: ['=', '!=', '>', '<', '>=', '<='],
    date: ['before', 'after', 'between'],
    select: ['is', 'is not'],
    'multi-tag': ['contains any', 'contains all'],
};
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Type-Aware Operator Display

*For any* column selected in the filter panel, the condition dropdown should display only the operators appropriate for that column's data type (text columns show text operators, number columns show comparison operators, date columns show temporal operators, select columns show equality operators, multi-tag columns show set operators).

**Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.5**

### Property 2: Type-Aware Input Display

*For any* column selected in the filter panel, the value input should render the appropriate input type for that column's data type (text columns show text input, number columns show number input, date columns show date picker, select columns show dropdown, multi-tag columns show multi-select).

**Validates: Requirements 4.1, 4.2, 4.3, 4.4**

### Property 3: Column Selection Enables Condition

*For any* column selected in the filter panel, the condition dropdown should transition from disabled to enabled state.

**Validates: Requirements 2.2**

### Property 4: Column Selection Persistence

*For any* column selected in a filter condition, that selection should remain unchanged until explicitly modified by the user.

**Validates: Requirements 2.3**

### Property 5: Add Condition Creates Row

*For any* filter panel state, clicking "Add More Filter" should increase the number of filter condition rows by exactly one.

**Validates: Requirements 5.1**

### Property 6: Remove Button Presence

*For any* filter condition row added to the panel, a remove button should be visible for that row (except when only one row exists).

**Validates: Requirements 5.3**

### Property 7: Remove Condition Deletes Row

*For any* filter condition row with a remove button, clicking that button should decrease the total number of condition rows by exactly one and remove that specific condition.

**Validates: Requirements 5.4**

### Property 8: Multiple Conditions Combined with AND

*For any* set of multiple filter conditions applied, the resulting filtered data should only include records that satisfy all conditions simultaneously (logical AND).

**Validates: Requirements 5.2, 8.8**

### Property 9: Empty Value Validation

*For any* filter condition with an empty or whitespace-only value, the validation system should prevent filter application and display an error message.

**Validates: Requirements 6.5**

### Property 10: Date Format Validation

*For any* date value entered in a date column filter, the validation system should verify it matches a valid date format and reject invalid dates.

**Validates: Requirements 12.1**

### Property 11: Number Format Validation

*For any* value entered in a number column filter, the validation system should verify it is numeric and reject non-numeric values.

**Validates: Requirements 12.2**

### Property 12: Validation Error Display

*For any* filter condition that fails validation, an inline error message should appear below that specific input field.

**Validates: Requirements 12.3**

### Property 13: Validation Blocks Application

*For any* filter panel state containing one or more validation errors, the apply button should be disabled or the apply action should be prevented.

**Validates: Requirements 12.4**

### Property 14: Filter Application Sends Data

*For any* valid filter configuration, clicking the apply button should trigger a request to the backend containing the serialized filter conditions.

**Validates: Requirements 6.1**

### Property 15: Filtered Results Match Conditions

*For any* set of applied filter conditions, the returned client records should satisfy all specified conditions (no false positives, no false negatives within the filtered set).

**Validates: Requirements 6.2**

### Property 16: Active Filter Badge Display

*For any* applied filter condition, a corresponding filter badge should be visible in the UI displaying the column, condition, and value.

**Validates: Requirements 1.4, 6.3, 16.1**

### Property 17: Active Filter Button Highlight

*For any* filter panel state with one or more applied conditions, the filter button should display a visual highlight indicator.

**Validates: Requirements 6.4**

### Property 18: Badge Removal Updates Filters

*For any* filter badge displayed, clicking its remove icon should remove that condition from the active filters and re-apply the remaining conditions.

**Validates: Requirements 16.3**

### Property 19: Badge Format Consistency

*For any* filter badge displayed, the text should follow the format "Column: Condition Value" where Column is the human-readable label, Condition is the operator, and Value is the filter value.

**Validates: Requirements 16.2**

### Property 20: Reset Clears All Conditions

*For any* filter panel state with one or more conditions, clicking the reset button should remove all filter conditions.

**Validates: Requirements 7.1**

### Property 21: Reset Returns All Records

*For any* filtered client table, clicking reset should result in the table displaying the complete unfiltered client list.

**Validates: Requirements 7.2**

### Property 22: Reset Clears Badges

*For any* filter panel with visible badges, clicking reset should remove all badge elements from the UI.

**Validates: Requirements 7.3**

### Property 23: Unsaved Changes Detection

*For any* filter condition modified after filters have been applied, an "unsaved changes" indicator should appear in the UI.

**Validates: Requirements 11.1**

### Property 24: Apply and Reset Clear Unsaved Indicator

*For any* filter panel showing an "unsaved changes" indicator, clicking either apply or reset should remove that indicator.

**Validates: Requirements 11.2, 11.3**

### Property 25: Backend Parses Filter JSON

*For any* valid filter JSON received in the query parameter, the backend filter service should successfully parse it into filter condition objects without errors.

**Validates: Requirements 8.1**

### Property 26: SQL Operator Mapping

*For any* filter condition processed by the backend, the correct SQL operator should be used based on the condition type (contains → LIKE, is → =, > → >, between → BETWEEN, etc.).

**Validates: Requirements 8.2, 8.3, 8.4, 8.5**

### Property 27: Multi-Tag Contains Any

*For any* multi-tag filter with "contains any" condition and a set of tag values, the query should return records where the tags column contains at least one of the specified tags.

**Validates: Requirements 8.6**

### Property 28: Multi-Tag Contains All

*For any* multi-tag filter with "contains all" condition and a set of tag values, the query should return records where the tags column contains every one of the specified tags.

**Validates: Requirements 8.7**

### Property 29: Null Value Ignored

*For any* filter condition with a null or undefined value, the backend should ignore that condition and not include it in the query.

**Validates: Requirements 14.2**

### Property 30: Invalid Column Logged and Ignored

*For any* filter condition with a column name that doesn't exist in the database schema, the backend should log an error and ignore that condition without throwing an exception.

**Validates: Requirements 14.4**

### Property 31: Save Filter Sends Data

*For any* valid filter name and filter configuration, clicking save should send a POST request to the backend with the name and filter JSON.

**Validates: Requirements 9.2**

### Property 32: Saved Filter Database Structure

*For any* filter saved to the database, the record should contain the required fields: id, user_id, name, filters (JSON), created_at, updated_at.

**Validates: Requirements 9.3**

### Property 33: Save Success Notification

*For any* successful filter save operation, a success notification should be displayed to the user.

**Validates: Requirements 9.4**

### Property 34: User-Specific Saved Filters

*For any* user viewing the saved filters dropdown, only filters created by that user should be displayed in the list.

**Validates: Requirements 10.1**

### Property 35: Load Saved Filter Populates Conditions

*For any* saved filter selected from the dropdown, all filter conditions from that saved configuration should populate the filter panel rows.

**Validates: Requirements 10.2**

### Property 36: Load Saved Filter Auto-Applies

*For any* saved filter loaded from the dropdown, the filters should be automatically applied to the client table without requiring an additional apply click.

**Validates: Requirements 10.3**

### Property 37: Load Saved Filter Shows Badges

*For any* saved filter loaded and applied, filter badges should be displayed for each condition in the loaded configuration.

**Validates: Requirements 10.4**

### Property 38: Saved Filters Sorted by Date

*For any* list of saved filters displayed in the dropdown, the filters should be ordered with the most recently created filter first.

**Validates: Requirements 10.5**

### Property 39: Filter Serialization Round-Trip

*For any* valid filter configuration, serializing to JSON and then deserializing should produce an equivalent filter configuration (structure preservation).

**Validates: Requirements 13.1, 13.2, 13.3**

### Property 40: URL Encoding Round-Trip

*For any* applied filter configuration, encoding it in the URL and then loading the page with that URL should restore the exact same filter configuration and apply it to the table.

**Validates: Requirements 17.1, 17.2, 17.3, 13.4**

## Error Handling

### Frontend Error Handling

**Validation Errors:**
- Empty filter values: Display inline error "Value is required"
- Invalid date format: Display inline error "Invalid date format"
- Invalid number format: Display inline error "Must be a number"
- Empty filter name on save: Display modal error "Filter name is required"

**Network Errors:**
- Failed filter application: Display notification "Failed to apply filters. Please try again."
- Failed filter save: Display notification "Failed to save filter. Please try again."
- Failed saved filter load: Display notification "Failed to load saved filters."

**State Errors:**
- Maximum conditions reached (10): Disable "Add More Filter" button
- Minimum conditions (1): Hide remove button on last remaining condition

### Backend Error Handling

**Request Validation:**
- Invalid JSON in filters parameter: Log error, return all records (graceful degradation)
- Missing required fields in save request: Return 422 validation error with field-specific messages
- Malformed filter structure: Log error, ignore malformed conditions

**Database Errors:**
- Invalid column name: Log warning, skip that condition, continue with valid conditions
- Query timeout: Return 500 error with message "Query took too long. Please refine your filters."
- Save filter database error: Return 500 error with message "Failed to save filter."

**Authorization Errors:**
- Attempt to delete another user's saved filter: Return 403 Forbidden
- Unauthenticated request: Redirect to login (handled by middleware)

### Error Logging

All backend errors should be logged with context:
```php
Log::warning('Invalid filter column', [
    'column' => $condition['column'],
    'user_id' => auth()->id(),
    'filters' => $filtersJson,
]);
```

## Testing Strategy

### Dual Testing Approach

The Client Smart Filter feature requires both unit tests and property-based tests to ensure comprehensive coverage:

**Unit Tests** focus on:
- Specific UI examples (filter panel displays correct buttons, dropdown contains expected columns)
- Edge cases (minimum/maximum condition limits, empty filter states, between date condition shows two pickers)
- Integration points (Inertia requests, API responses, database saves)
- Error conditions (network failures, validation errors, malformed data)

**Property-Based Tests** focus on:
- Universal properties across all inputs (type-aware rendering, validation rules, filter logic)
- Comprehensive input coverage through randomization (random filter combinations, random data types, random values)
- Round-trip properties (serialization/deserialization, URL encoding/decoding)
- Invariants (AND logic always applies, badges always match conditions, user-specific filters)

Together, unit tests catch concrete bugs in specific scenarios, while property tests verify general correctness across the entire input space.

### Frontend Testing

**Framework:** Vitest + React Testing Library

**Unit Tests:**
- Filter panel renders with correct initial state
- Clicking filter button shows panel
- Column dropdown contains all expected options
- "Between" date condition shows two date pickers
- Maximum 10 conditions enforced
- Minimum 1 condition enforced (remove button hidden)
- Empty filter name validation on save
- Network error displays notification

**Property-Based Tests (using fast-check):**

Each property test should run a minimum of 100 iterations and include a comment tag referencing the design property.

```typescript
// Feature: client-smart-filter, Property 1: Type-Aware Operator Display
test('any column type shows correct operators', () => {
    fc.assert(
        fc.property(
            fc.constantFrom('text', 'number', 'date', 'select', 'multi-tag'),
            (columnType) => {
                const operators = getOperatorsForType(columnType);
                const expected = CONDITION_OPERATORS[columnType];
                expect(operators).toEqual(expected);
            }
        ),
        { numRuns: 100 }
    );
});

// Feature: client-smart-filter, Property 8: Multiple Conditions Combined with AND
test('multiple conditions use AND logic', () => {
    fc.assert(
        fc.property(
            fc.array(fc.record({
                column: fc.constantFrom('name', 'email', 'status'),
                condition: fc.constant('is'),
                value: fc.string()
            }), { minLength: 2, maxLength: 5 }),
            fc.array(fc.record({
                name: fc.string(),
                email: fc.emailAddress(),
                status: fc.constantFrom('active', 'inactive')
            })),
            (conditions, clients) => {
                const filtered = applyFilters(clients, conditions);
                // Every returned client must satisfy ALL conditions
                filtered.forEach(client => {
                    conditions.forEach(cond => {
                        expect(client[cond.column]).toBe(cond.value);
                    });
                });
            }
        ),
        { numRuns: 100 }
    );
});

// Feature: client-smart-filter, Property 39: Filter Serialization Round-Trip
test('serialize then deserialize preserves filter structure', () => {
    fc.assert(
        fc.property(
            fc.array(fc.record({
                column: fc.constantFrom('name', 'email', 'priority', 'created_date', 'tags'),
                condition: fc.string(),
                value: fc.oneof(
                    fc.string(),
                    fc.array(fc.string()),
                    fc.record({ from: fc.date(), to: fc.date() })
                )
            })),
            (filters) => {
                const serialized = JSON.stringify(filters);
                const deserialized = JSON.parse(serialized);
                expect(deserialized).toEqual(filters);
            }
        ),
        { numRuns: 100 }
    );
});

// Feature: client-smart-filter, Property 40: URL Encoding Round-Trip
test('encode in URL then decode restores filters', () => {
    fc.assert(
        fc.property(
            fc.array(fc.record({
                column: fc.string(),
                condition: fc.string(),
                value: fc.string()
            })),
            (filters) => {
                const encoded = encodeURIComponent(JSON.stringify(filters));
                const decoded = JSON.parse(decodeURIComponent(encoded));
                expect(decoded).toEqual(filters);
            }
        ),
        { numRuns: 100 }
    );
});
```

### Backend Testing

**Framework:** Pest (PHP)

**Unit Tests:**
- ClientFilterService parses valid JSON correctly
- Empty filters parameter returns all records
- Invalid JSON returns all records (graceful degradation)
- Invalid column name logs error and skips condition
- Null value in condition is ignored
- SavedFilterController validates required fields
- SavedFilterController only returns user's own filters
- SavedFilterController prevents deleting other user's filters

**Property-Based Tests (using Pest's dataset feature for parameterized testing):**

```php
// Feature: client-smart-filter, Property 26: SQL Operator Mapping
test('any condition type maps to correct SQL operator', function ($condition, $expectedOperator) {
    $service = new ClientFilterService();
    $query = Client::query();
    
    $filters = json_encode([
        ['column' => 'name', 'condition' => $condition, 'value' => 'test']
    ]);
    
    $result = $service->applyFilters($query, $filters);
    $sql = $result->toSql();
    
    expect($sql)->toContain($expectedOperator);
})->with([
    ['contains', 'LIKE'],
    ['is', '='],
    ['is not', '!='],
    ['>', '>'],
    ['<', '<'],
    ['>=', '>='],
    ['<=', '<='],
    ['between', 'BETWEEN'],
]);

// Feature: client-smart-filter, Property 27: Multi-Tag Contains Any
test('contains any matches records with at least one tag', function () {
    // Create test clients with various tag combinations
    $client1 = Client::factory()->create(['tags' => 'VIP,Premium']);
    $client2 = Client::factory()->create(['tags' => 'Standard,VIP']);
    $client3 = Client::factory()->create(['tags' => 'Standard']);
    
    $service = new ClientFilterService();
    $query = Client::query();
    
    $filters = json_encode([
        ['column' => 'tags', 'condition' => 'contains any', 'value' => ['VIP', 'Premium']]
    ]);
    
    $results = $service->applyFilters($query, $filters)->get();
    
    // Should include client1 (has both) and client2 (has VIP)
    // Should exclude client3 (has neither)
    expect($results)->toHaveCount(2);
    expect($results->pluck('client_id'))->toContain($client1->client_id, $client2->client_id);
    expect($results->pluck('client_id'))->not->toContain($client3->client_id);
});

// Feature: client-smart-filter, Property 28: Multi-Tag Contains All
test('contains all matches records with every specified tag', function () {
    $client1 = Client::factory()->create(['tags' => 'VIP,Premium,Urgent']);
    $client2 = Client::factory()->create(['tags' => 'VIP,Premium']);
    $client3 = Client::factory()->create(['tags' => 'VIP']);
    
    $service = new ClientFilterService();
    $query = Client::query();
    
    $filters = json_encode([
        ['column' => 'tags', 'condition' => 'contains all', 'value' => ['VIP', 'Premium']]
    ]);
    
    $results = $service->applyFilters($query, $filters)->get();
    
    // Should include client1 and client2 (both have VIP AND Premium)
    // Should exclude client3 (only has VIP)
    expect($results)->toHaveCount(2);
    expect($results->pluck('client_id'))->toContain($client1->client_id, $client2->client_id);
    expect($results->pluck('client_id'))->not->toContain($client3->client_id);
});

// Feature: client-smart-filter, Property 15: Filtered Results Match Conditions
test('filtered results satisfy all conditions', function () {
    // Create diverse test data
    Client::factory()->count(50)->create();
    
    $service = new ClientFilterService();
    $query = Client::query();
    
    $filters = json_encode([
        ['column' => 'status', 'condition' => 'is', 'value' => 'active'],
        ['column' => 'priority', 'condition' => '>', 'value' => '5']
    ]);
    
    $results = $service->applyFilters($query, $filters)->get();
    
    // Every result must satisfy both conditions
    foreach ($results as $client) {
        expect($client->status)->toBe('active');
        expect($client->priority)->toBeGreaterThan(5);
    }
});
```

### Integration Tests

**Scenarios to test:**
1. Full filter workflow: Open panel → Configure filters → Apply → See filtered results → Reset → See all results
2. Save filter workflow: Configure filters → Save with name → Load saved filter → Verify same results
3. URL persistence: Apply filters → Copy URL → Open in new tab → Verify same filters applied
4. Badge interaction: Apply filters → Click badge X → Verify condition removed and filters reapplied
5. Validation workflow: Enter invalid value → See error → Fix value → Apply successfully

### Performance Tests

**Backend query performance:**
- Benchmark filter queries against 10,000 client records
- Verify queries complete within 2 seconds
- Test with various filter combinations (1 condition, 5 conditions, 10 conditions)
- Verify database indexes are used (check EXPLAIN output)

**Frontend rendering performance:**
- Test filter panel with maximum 10 conditions
- Verify no lag when adding/removing conditions
- Test with large saved filter dropdown (100+ saved filters)


## Implementation Details

### Filter Processing Algorithm

**Frontend Filter Application Flow:**

```typescript
function applyFilters(conditions: FilterCondition[]): void {
    // 1. Validate all conditions
    const errors = validateConditions(conditions);
    if (Object.keys(errors).length > 0) {
        setValidationErrors(errors);
        return;
    }
    
    // 2. Serialize to JSON
    const filtersJson = JSON.stringify(conditions);
    
    // 3. Encode for URL
    const encoded = encodeURIComponent(filtersJson);
    
    // 4. Update URL and trigger Inertia request
    router.get(`/clients?filters=${encoded}`, {}, {
        preserveState: true,
        preserveScroll: true,
    });
    
    // 5. Mark as applied (no unsaved changes)
    setHasUnsavedChanges(false);
}
```

**Backend Query Building Algorithm:**

```php
public function applyFilters(Builder $query, ?string $filtersJson): Builder
{
    // 1. Handle empty/null filters
    if (empty($filtersJson)) {
        return $query;
    }
    
    // 2. Parse JSON
    try {
        $filters = json_decode($filtersJson, true);
        if (!is_array($filters)) {
            Log::warning('Invalid filter JSON structure');
            return $query;
        }
    } catch (\Exception $e) {
        Log::error('Failed to parse filter JSON', ['error' => $e->getMessage()]);
        return $query;
    }
    
    // 3. Apply each condition (AND logic)
    foreach ($filters as $condition) {
        if (!$this->validateCondition($condition)) {
            continue; // Skip invalid conditions
        }
        
        $query = $this->applyCondition($query, $condition);
    }
    
    return $query;
}

private function applyCondition(Builder $query, array $condition): Builder
{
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
            Log::warning('Unknown filter operator', ['operator' => $operator]);
            return $query;
    }
}
```

### State Management

**Frontend State Structure:**

```typescript
interface FilterPanelState {
    // Current filter conditions being edited
    conditions: FilterCondition[];
    
    // Last applied conditions (for change detection)
    appliedConditions: FilterCondition[];
    
    // Validation errors keyed by condition index
    validationErrors: Record<number, string>;
    
    // Whether there are unsaved changes
    hasUnsavedChanges: boolean;
    
    // Whether save modal is open
    showSaveModal: boolean;
    
    // Available saved filters
    savedFilters: SavedFilter[];
    
    // Currently selected saved filter (if any)
    selectedSavedFilterId: number | null;
}
```

**State Transitions:**

1. **Initial Load:**
   - Check URL for filters parameter
   - If present: decode, populate conditions, mark as applied
   - If absent: initialize with one empty condition

2. **User Edits Condition:**
   - Update conditions array
   - If appliedConditions exists: set hasUnsavedChanges = true
   - Clear validation error for that condition

3. **User Clicks Apply:**
   - Validate all conditions
   - If valid: serialize, update URL, send request
   - On success: set appliedConditions = conditions, hasUnsavedChanges = false

4. **User Clicks Reset:**
   - Set conditions = [empty condition]
   - Set appliedConditions = []
   - Set hasUnsavedChanges = false
   - Update URL (remove filters parameter)
   - Send request for all records

5. **User Loads Saved Filter:**
   - Set conditions = savedFilter.filters
   - Trigger apply flow automatically

### URL Encoding Strategy

**Encoding:**
```typescript
const filtersJson = JSON.stringify(conditions);
const encoded = encodeURIComponent(filtersJson);
const url = `/clients?filters=${encoded}`;
```

**Decoding:**
```typescript
const urlParams = new URLSearchParams(window.location.search);
const encoded = urlParams.get('filters');
if (encoded) {
    const decoded = decodeURIComponent(encoded);
    const conditions = JSON.parse(decoded);
}
```

**Example Encoded URL:**
```
/clients?filters=%5B%7B%22column%22%3A%22name%22%2C%22condition%22%3A%22contains%22%2C%22value%22%3A%22John%22%7D%2C%7B%22column%22%3A%22status%22%2C%22condition%22%3A%22is%22%2C%22value%22%3A%22active%22%7D%5D
```

### Database Indexing Strategy

**Required Indexes:**

```sql
-- Existing indexes (verify in migration)
ALTER TABLE clients ADD INDEX idx_name (name);
ALTER TABLE clients ADD INDEX idx_email (email);
ALTER TABLE clients ADD INDEX idx_status (status);
ALTER TABLE clients ADD INDEX idx_created_at (created_at);
ALTER TABLE clients ADD INDEX idx_assignee_id (assignee_id);
ALTER TABLE clients ADD INDEX idx_office_branch_id (office_branch_id);

-- Composite index for common filter combinations
ALTER TABLE clients ADD INDEX idx_status_priority (status, priority);
ALTER TABLE clients ADD INDEX idx_branch_assignee (office_branch_id, assignee_id);
```

**Index Usage Verification:**

```php
// In development, log EXPLAIN output
if (config('app.debug')) {
    $explain = DB::select('EXPLAIN ' . $query->toSql(), $query->getBindings());
    Log::debug('Filter query plan', ['explain' => $explain]);
}
```

### Component Hierarchy

```
ClientIndexPage
├── HeaderContent (existing)
├── FilterPanel (new)
│   ├── FilterConditionRow (new) [1-10 instances]
│   │   ├── Select (column dropdown)
│   │   ├── Select (condition dropdown)
│   │   └── DynamicValueInput (new)
│   │       ├── Input (for text/number)
│   │       ├── DatePicker (for dates)
│   │       ├── Select (for select columns)
│   │       └── MultiSelect (for multi-tag)
│   ├── FilterBadge (new) [0-10 instances]
│   ├── Button (Add More Filter)
│   ├── Button (Apply)
│   ├── Button (Reset)
│   ├── Select (Saved Filters dropdown)
│   └── SaveFilterModal (new)
│       ├── Dialog
│       ├── Input (filter name)
│       └── Button (Save/Cancel)
└── TableClient (existing, receives filtered data)
```

### Validation Rules

**Frontend Validation:**

```typescript
function validateConditions(conditions: FilterCondition[]): Record<number, string> {
    const errors: Record<number, string> = {};
    
    conditions.forEach((condition, index) => {
        // Check for empty column
        if (!condition.column) {
            errors[index] = 'Please select a column';
            return;
        }
        
        // Check for empty condition
        if (!condition.condition) {
            errors[index] = 'Please select a condition';
            return;
        }
        
        // Check for empty value
        if (condition.value === '' || condition.value === null) {
            errors[index] = 'Value is required';
            return;
        }
        
        // Type-specific validation
        const column = FILTER_COLUMNS.find(c => c.key === condition.column);
        if (!column) return;
        
        switch (column.type) {
            case 'number':
                if (isNaN(Number(condition.value))) {
                    errors[index] = 'Must be a number';
                }
                break;
                
            case 'date':
                if (condition.condition === 'between') {
                    const range = condition.value as DateRange;
                    if (!isValidDate(range.from) || !isValidDate(range.to)) {
                        errors[index] = 'Invalid date format';
                    }
                    if (new Date(range.from) > new Date(range.to)) {
                        errors[index] = 'Start date must be before end date';
                    }
                } else {
                    if (!isValidDate(condition.value as string)) {
                        errors[index] = 'Invalid date format';
                    }
                }
                break;
                
            case 'multi-tag':
                if (!Array.isArray(condition.value) || condition.value.length === 0) {
                    errors[index] = 'Please select at least one tag';
                }
                break;
        }
    });
    
    return errors;
}

function isValidDate(dateString: string): boolean {
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date.getTime());
}
```

**Backend Validation:**

```php
private function validateCondition(array $condition): bool
{
    // Check required fields
    if (!isset($condition['column'], $condition['condition'], $condition['value'])) {
        return false;
    }
    
    // Check column exists
    $column = $this->getColumnName($condition['column']);
    if ($column === null) {
        Log::warning('Invalid filter column', ['column' => $condition['column']]);
        return false;
    }
    
    // Check value is not empty (except for specific cases)
    if ($condition['value'] === '' || $condition['value'] === null) {
        return false;
    }
    
    return true;
}
```

### Saved Filter Operations

**Save Filter:**

```typescript
async function saveFilter(name: string): Promise<void> {
    try {
        const response = await axios.post('/saved-filters', {
            name: name.trim(),
            filters: conditions,
        });
        
        showNotification('success', 'Filter saved successfully');
        
        // Add to saved filters list
        setSavedFilters([response.data.filter, ...savedFilters]);
        
        // Close modal
        setShowSaveModal(false);
    } catch (error) {
        showNotification('error', 'Failed to save filter');
    }
}
```

**Load Filter:**

```typescript
function loadSavedFilter(filterId: number): void {
    const savedFilter = savedFilters.find(f => f.id === filterId);
    if (!savedFilter) return;
    
    // Populate conditions
    setConditions(savedFilter.filters);
    
    // Auto-apply
    applyFilters(savedFilter.filters);
    
    // Track which saved filter is active
    setSelectedSavedFilterId(filterId);
}
```

**Delete Filter:**

```typescript
async function deleteSavedFilter(filterId: number): Promise<void> {
    const { confirm } = useConfirmation();
    
    confirm({
        title: 'Delete Saved Filter',
        description: 'Are you sure you want to delete this saved filter?',
        confirmText: 'Delete',
        variant: 'destructive',
        onConfirm: async () => {
            try {
                await axios.delete(`/saved-filters/${filterId}`);
                showNotification('success', 'Filter deleted');
                setSavedFilters(savedFilters.filter(f => f.id !== filterId));
            } catch (error) {
                showNotification('error', 'Failed to delete filter');
            }
        },
    });
}
```

### Performance Optimizations

**Frontend:**
1. **Debounce validation:** Validate on blur or after 500ms of no typing
2. **Memoize column options:** Use `useMemo` for column/condition dropdowns
3. **Lazy load saved filters:** Only fetch when dropdown is opened
4. **Optimize re-renders:** Use `React.memo` for FilterConditionRow and FilterBadge

**Backend:**
1. **Query result caching:** Cache filter results for 5 minutes using Laravel cache
2. **Eager loading:** Load relationships (assignee, branch) in single query
3. **Index hints:** Use index hints for complex queries
4. **Pagination:** Always paginate results (default 50 per page)

```php
// Optimized query with eager loading and pagination
$clients = $this->filterService
    ->applyFilters(Client::query(), $filtersJson)
    ->with(['assignee:id,name', 'branch:office_branch_id,office_name'])
    ->paginate(50);
```

### Migration Files

**Create saved_filters table:**

```php
// database/migrations/YYYY_MM_DD_HHMMSS_create_saved_filters_table.php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('saved_filters', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')
                  ->constrained()
                  ->onDelete('cascade');
            $table->string('name');
            $table->json('filters');
            $table->timestamps();
            
            // Composite index for efficient user filter retrieval
            $table->index(['user_id', 'created_at']);
        });
    }
    
    public function down(): void
    {
        Schema::dropIfExists('saved_filters');
    }
};
```

**Add indexes to clients table (if not already present):**

```php
// database/migrations/YYYY_MM_DD_HHMMSS_add_filter_indexes_to_clients_table.php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('clients', function (Blueprint $table) {
            // Check if indexes don't already exist before adding
            $table->index('name', 'idx_clients_name');
            $table->index('email', 'idx_clients_email');
            $table->index('status', 'idx_clients_status');
            $table->index('created_at', 'idx_clients_created_at');
            $table->index('assignee_id', 'idx_clients_assignee_id');
            $table->index('office_branch_id', 'idx_clients_office_branch_id');
            
            // Composite indexes for common filter combinations
            $table->index(['status', 'priority'], 'idx_clients_status_priority');
            $table->index(['office_branch_id', 'assignee_id'], 'idx_clients_branch_assignee');
        });
    }
    
    public function down(): void
    {
        Schema::table('clients', function (Blueprint $table) {
            $table->dropIndex('idx_clients_name');
            $table->dropIndex('idx_clients_email');
            $table->dropIndex('idx_clients_status');
            $table->dropIndex('idx_clients_created_at');
            $table->dropIndex('idx_clients_assignee_id');
            $table->dropIndex('idx_clients_office_branch_id');
            $table->dropIndex('idx_clients_status_priority');
            $table->dropIndex('idx_clients_branch_assignee');
        });
    }
};
```

### Route Definitions

**Add to routes/web.php:**

```php
// Saved Filters routes
Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/saved-filters', [SavedFilterController::class, 'index'])
         ->name('saved-filters.index');
    
    Route::post('/saved-filters', [SavedFilterController::class, 'store'])
         ->name('saved-filters.store');
    
    Route::delete('/saved-filters/{id}', [SavedFilterController::class, 'destroy'])
         ->name('saved-filters.destroy');
});

// Existing clients route (modify to accept filters parameter)
Route::get('/clients', [ClientController::class, 'index'])
     ->name('clients.index');
```

### Integration with Existing Code

**Modify ClientController@index:**

```php
public function index(Request $request)
{
    $filtersJson = $request->query('filters');
    
    $query = Client::query();
    
    // Apply filters if present
    if ($filtersJson) {
        $filterService = new ClientFilterService();
        $query = $filterService->applyFilters($query, $filtersJson);
    }
    
    // Existing logic for other filters (branch, date, etc.)
    // ...
    
    $clients = $query->with(['assignee:id,name', 'branch:office_branch_id,office_name'])
                     ->orderBy('created_at', 'desc')
                     ->paginate(50);
    
    // Fetch saved filters for current user
    $savedFilters = SavedFilter::forUser(auth()->id())->get();
    
    return Inertia::render('clients/index', [
        'clients' => $clients,
        'assignees' => User::select('id', 'name', 'email')->get(),
        'branches' => OfficeBranch::select('office_branch_id as id', 'office_name as name')->get(),
        'savedFilters' => $savedFilters,
        'filterColumns' => $this->getFilterColumns(),
    ]);
}

private function getFilterColumns(): array
{
    return [
        ['key' => 'name', 'label' => 'Name', 'type' => 'text'],
        ['key' => 'email', 'label' => 'Email', 'type' => 'text'],
        ['key' => 'phone', 'label' => 'Phone', 'type' => 'text'],
        ['key' => 'added_from', 'label' => 'Added From', 'type' => 'text'],
        ['key' => 'priority', 'label' => 'Priority', 'type' => 'number'],
        ['key' => 'created_date', 'label' => 'Created Date', 'type' => 'date'],
        [
            'key' => 'status',
            'label' => 'Status',
            'type' => 'select',
            'options' => [
                ['value' => 'active', 'label' => 'Active'],
                ['value' => 'inactive', 'label' => 'Inactive'],
                ['value' => 'archived', 'label' => 'Archived'],
            ]
        ],
        [
            'key' => 'assignee',
            'label' => 'Assignee',
            'type' => 'select',
            'options' => User::select('id as value', 'name as label')->get()->toArray()
        ],
        [
            'key' => 'branch',
            'label' => 'Branch',
            'type' => 'select',
            'options' => OfficeBranch::select('office_branch_id as value', 'office_name as label')->get()->toArray()
        ],
        [
            'key' => 'tags',
            'label' => 'Tags',
            'type' => 'multi-tag',
            'options' => TagsItem::select('tag_name as value', 'tag_name as label')->get()->toArray()
        ],
    ];
}
```

**Update pages/clients/index.tsx:**

```typescript
// Add FilterPanel import and props
import FilterPanel from '@/components/client/filterPanel';

interface Props {
    clients: Client[];
    assignees: Assignee[];
    branches: Branch[];
    savedFilters: SavedFilter[];  // New
    filterColumns: FilterColumn[];  // New
}

export default function ClientIndexPage({ 
    clients, 
    assignees, 
    branches,
    savedFilters,
    filterColumns 
}: Props) {
    // ... existing state ...
    
    return (
        <AppLayout breadcrumbs={[]}>
            <Head title="Clients" />
            <HeaderContent {...headerProps} />
            
            <div className="flex flex-col h-full px-6">
                {/* Add FilterPanel */}
                <FilterPanel
                    columns={filterColumns}
                    savedFilters={savedFilters}
                    onApply={(filters) => {
                        // Handled by FilterPanel internally via router.get
                    }}
                    onReset={() => {
                        router.get('/clients');
                    }}
                />
                
                {/* Existing search and table */}
                <div className="flex items-center justify-between py-5">
                    {/* ... existing search UI ... */}
                </div>
                
                <TableClient 
                    clients={clients}
                    searchQuery={searchQuery}
                    onView={handleView}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                />
            </div>
        </AppLayout>
    );
}
```

## Security Considerations

### Authorization

1. **Saved Filters:** Users can only view, edit, and delete their own saved filters
   - Enforce via `user_id` foreign key and controller checks
   - Use policy: `SavedFilterPolicy` with `view`, `delete` methods

2. **Client Data Access:** Respect existing client access controls
   - Filters should not bypass existing authorization
   - Apply same branch/assignee restrictions as non-filtered views

### Input Sanitization

1. **SQL Injection Prevention:**
   - Always use Eloquent query builder (parameterized queries)
   - Never concatenate user input directly into SQL
   - Validate column names against whitelist

2. **XSS Prevention:**
   - Sanitize filter values before displaying in badges
   - Use React's built-in XSS protection (automatic escaping)
   - Validate JSON structure before parsing

3. **JSON Injection:**
   - Validate JSON structure and depth
   - Limit filter array size (max 10 conditions)
   - Reject malformed JSON gracefully

### Rate Limiting

Apply rate limiting to prevent abuse:

```php
// In routes/web.php
Route::middleware(['auth', 'throttle:60,1'])->group(function () {
    Route::post('/saved-filters', [SavedFilterController::class, 'store']);
});

Route::middleware(['auth', 'throttle:120,1'])->group(function () {
    Route::get('/clients', [ClientController::class, 'index']);
});
```

### Data Validation

**Backend validation for saved filters:**

```php
public function store(Request $request)
{
    $validated = $request->validate([
        'name' => 'required|string|max:255',
        'filters' => 'required|json|max:10000', // Limit JSON size
    ]);
    
    // Additional validation: parse and validate filter structure
    $filters = json_decode($validated['filters'], true);
    
    if (!is_array($filters) || count($filters) > 10) {
        return response()->json([
            'message' => 'Invalid filter structure'
        ], 422);
    }
    
    // Validate each condition
    foreach ($filters as $condition) {
        if (!isset($condition['column'], $condition['condition'], $condition['value'])) {
            return response()->json([
                'message' => 'Invalid filter condition structure'
            ], 422);
        }
    }
    
    // Create saved filter
    $savedFilter = SavedFilter::create([
        'user_id' => auth()->id(),
        'name' => $validated['name'],
        'filters' => $validated['filters'],
    ]);
    
    return response()->json([
        'success' => true,
        'message' => 'Filter saved successfully',
        'filter' => $savedFilter,
    ]);
}
```

## Deployment Considerations

### Database Migration Strategy

1. Run migrations in this order:
   - Create `saved_filters` table
   - Add indexes to `clients` table (if not present)

2. Verify indexes are created:
   ```sql
   SHOW INDEX FROM clients;
   ```

3. Monitor index usage after deployment:
   ```sql
   SELECT * FROM information_schema.statistics 
   WHERE table_name = 'clients' AND table_schema = DATABASE();
   ```

### Rollback Plan

If issues arise:

1. **Frontend rollback:** Remove FilterPanel component from clients/index.tsx
2. **Backend rollback:** Remove filter parameter handling from ClientController
3. **Database rollback:** Run down migrations to remove saved_filters table and indexes

### Monitoring

**Metrics to track:**
- Average filter query execution time
- Number of saved filters per user
- Most commonly used filter combinations
- Filter query failure rate
- API response times for /clients endpoint

**Logging:**
```php
// Log slow queries
if ($executionTime > 2000) {
    Log::warning('Slow filter query', [
        'execution_time_ms' => $executionTime,
        'filters' => $filtersJson,
        'user_id' => auth()->id(),
    ]);
}
```

### Feature Flags

Consider using a feature flag for gradual rollout:

```php
// In ClientController
if (config('features.smart_filters_enabled')) {
    $filterService = new ClientFilterService();
    $query = $filterService->applyFilters($query, $filtersJson);
}
```

```typescript
// In frontend
{config.features.smartFiltersEnabled && (
    <FilterPanel {...props} />
)}
```

## Future Enhancements

### Phase 2 Potential Features

1. **Filter Templates:** Pre-defined filter templates for common use cases
   - "High Priority Active Clients"
   - "Unassigned Clients"
   - "Clients Created This Month"

2. **Advanced Operators:**
   - "is empty" / "is not empty" for nullable fields
   - "starts with" / "ends with" for text fields
   - "in last N days" for date fields

3. **OR Logic:** Support combining conditions with OR in addition to AND
   - Add condition group UI
   - Nested filter structure

4. **Filter Sharing:** Share saved filters with team members
   - Add `is_shared` boolean to saved_filters table
   - Add sharing permissions

5. **Filter Analytics:** Track which filters are most used
   - Add usage_count to saved_filters
   - Show "popular filters" section

6. **Export Filtered Data:** Export filtered client list to CSV/Excel
   - Add export button when filters are active
   - Generate file with current filter results

7. **Filter History:** Track recently used filters
   - Store in localStorage or database
   - Quick access to recent filters

8. **Smart Suggestions:** Suggest filters based on user behavior
   - ML-based filter recommendations
   - "Users like you also filtered by..."

