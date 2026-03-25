# Implementation Plan: Client Smart Filter

## Overview

This implementation plan breaks down the Client Smart Filter feature into discrete, sequential coding tasks. The feature enables users to dynamically filter client data using multiple conditions with a type-aware UI, save filter configurations, and load previously saved filters. The implementation follows the existing Interlace CRM architecture: Laravel backend + Inertia.js + React frontend.

## Tasks

- [x] 1. Set up database schema and models
  - [x] 1.1 Create saved_filters table migration
    - Create migration file: `database/migrations/YYYY_MM_DD_HHMMSS_create_saved_filters_table.php`
    - Define table schema: id, user_id (foreign key), name, filters (JSON), timestamps
    - Add composite index on (user_id, created_at) for efficient retrieval
    - _Requirements: 9.3_

  - [x] 1.2 Create clients table indexes migration
    - Create migration file: `database/migrations/YYYY_MM_DD_HHMMSS_add_filter_indexes_to_clients_table.php`
    - Add indexes for filterable columns: name, email, status, created_at, assignee_id, office_branch_id
    - Add composite indexes: (status, priority), (office_branch_id, assignee_id)
    - _Requirements: 15.2_

  - [x] 1.3 Create SavedFilter Eloquent model
    - Create model file: `app/Models/SavedFilter.php`
    - Define fillable fields: user_id, name, filters
    - Add casts: filters → array, timestamps → datetime
    - Define user relationship (belongsTo)
    - Add forUser scope for filtering by user_id
    - _Requirements: 9.3, 10.1_

- [x] 2. Implement backend filter service
  - [x] 2.1 Create ClientFilterService class
    - Create service file: `app/Services/ClientFilterService.php`
    - Implement applyFilters() method to accept query builder and filters JSON
    - Implement parseFilters() private method to parse and validate JSON
    - Implement getColumnName() private method with column mapping
    - Implement validateCondition() private method
    - _Requirements: 8.1, 14.1, 14.2_

  - [x] 2.2 Implement text filter conditions
    - Add applyCondition() method handling: is, is not, contains, does not contain
    - Map to SQL operators: =, !=, LIKE, NOT LIKE
    - Handle null/empty values gracefully
    - _Requirements: 8.2, 8.3, 14.2_

  - [x] 2.3 Implement number and comparison filter conditions
    - Handle operators: =, !=, >, <, >=, <=
    - Map directly to SQL comparison operators
    - Validate numeric values
    - _Requirements: 8.4_

  - [x] 2.4 Implement date filter conditions
    - Handle operators: before, after, between
    - Map to SQL: whereDate <, whereDate >, whereBetween
    - Handle date range objects for "between" condition
    - _Requirements: 8.5_

  - [x] 2.5 Implement multi-tag filter conditions
    - Handle "contains any" operator using OR WHERE clauses
    - Handle "contains all" operator using multiple AND WHERE clauses
    - Support array values for tag lists
    - _Requirements: 8.6, 8.7_

  - [x] 2.6 Add error handling and logging
    - Log invalid column names and continue gracefully
    - Log malformed JSON and return unfiltered results
    - Log unknown operators
    - Handle exceptions without breaking the query
    - _Requirements: 14.4_

  - [x] 2.7 Write property test for SQL operator mapping
    - **Property 26: SQL Operator Mapping**
    - **Validates: Requirements 8.2, 8.3, 8.4, 8.5**
    - Test that each condition type maps to correct SQL operator
    - Use Pest dataset with all condition/operator pairs

  - [x] 2.8 Write property test for multi-tag contains any
    - **Property 27: Multi-Tag Contains Any**
    - **Validates: Requirements 8.6**
    - Test that "contains any" returns records with at least one matching tag
    - Create test clients with various tag combinations

  - [x] 2.9 Write property test for multi-tag contains all
    - **Property 28: Multi-Tag Contains All**
    - **Validates: Requirements 8.7**
    - Test that "contains all" returns only records with every specified tag
    - Verify exclusion of records missing any tag

  - [x] 2.10 Write property test for AND logic
    - **Property 8: Multiple Conditions Combined with AND**
    - **Validates: Requirements 5.2, 8.8**
    - Test that multiple conditions are combined with AND logic
    - Verify all returned records satisfy all conditions

- [x] 3. Implement SavedFilterController
  - [x] 3.1 Create SavedFilterController
    - Create controller file: `app/Http/Controllers/SavedFilterController.php`
    - Implement index() method to list user's saved filters
    - Implement store() method to save new filter with validation
    - Implement destroy() method to delete saved filter with authorization check
    - _Requirements: 9.1, 9.2, 10.1_

  - [x] 3.2 Add validation and authorization
    - Validate store request: name (required, string, max:255), filters (required, json, max:10000)
    - Validate filter structure: array with max 10 conditions
    - Ensure users can only delete their own filters (403 check)
    - _Requirements: 9.5, 10.1_

  - [x] 3.3 Add routes for saved filters
    - Add routes to `routes/web.php`: GET /saved-filters, POST /saved-filters, DELETE /saved-filters/{id}
    - Apply auth and verified middleware
    - _Requirements: 9.2, 10.1_

  - [x] 3.4 Write unit tests for SavedFilterController
    - Test index() returns only user's filters
    - Test store() validates required fields
    - Test destroy() prevents deleting other user's filters
    - Test successful save returns correct response structure

- [x] 4. Modify ClientController to support filters
  - [x] 4.1 Update ClientController@index method
    - Extract filters query parameter from request
    - Instantiate ClientFilterService and apply filters to query
    - Fetch saved filters for current user using SavedFilter::forUser()
    - Pass filterColumns configuration to Inertia view
    - Pass savedFilters to Inertia view
    - _Requirements: 6.1, 6.2, 10.1_

  - [x] 4.2 Create getFilterColumns() helper method
    - Return array of FilterColumn configurations
    - Include column key, label, type, and options (for select/multi-tag)
    - Fetch dynamic options from database: assignees, branches, tags, statuses
    - _Requirements: 2.1, 3.1, 3.2, 3.3, 3.4, 3.5_

  - [x] 4.3 Write unit test for filter parameter handling
    - Test that valid filters JSON is parsed and applied
    - Test that null/empty filters return all records
    - Test that malformed JSON returns all records gracefully

- [x] 5. Checkpoint - Ensure backend tests pass
  - Run backend tests: `php artisan test`
  - Verify migrations run successfully
  - Ensure all tests pass, ask the user if questions arise

- [x] 6. Create TypeScript type definitions
  - [x] 6.1 Create filter type definitions file
    - Create file: `resources/js/types/filter.ts`
    - Define ColumnType: 'text' | 'number' | 'date' | 'select' | 'multi-tag'
    - Define FilterColumn interface: key, label, type, options?
    - Define SelectOption interface: value, label
    - Define FilterCondition interface: column, condition, value
    - Define DateRange interface: from, to
    - Define SavedFilter interface: id, name, filters, created_at, updated_at
    - _Requirements: 13.1, 13.2, 13.3_

  - [x] 6.2 Create condition operators constant
    - Define CONDITION_OPERATORS mapping ColumnType to operator arrays
    - Text: ['is', 'is not', 'contains', 'does not contain']
    - Number: ['=', '!=', '>', '<', '>=', '<=']
    - Date: ['before', 'after', 'between']
    - Select: ['is', 'is not']
    - Multi-tag: ['contains any', 'contains all']
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

- [x] 7. Implement FilterBadge component
  - [x] 7.1 Create FilterBadge component
    - Create file: `resources/js/components/client/filterBadge.tsx`
    - Accept props: condition, columnLabel, onRemove
    - Display format: "Column: Condition Value"
    - Render X icon button for removal
    - Style with distinct visual appearance
    - _Requirements: 1.4, 6.3, 16.1, 16.2, 16.4_

  - [x] 7.2 Handle different value types in badge display
    - Format text/number/select values as strings
    - Format date ranges as "from X to Y"
    - Format multi-tag arrays as comma-separated list
    - _Requirements: 16.2_

  - [~] 7.3 Write unit test for FilterBadge rendering
    - Test badge displays correct format for each column type
    - Test X icon click triggers onRemove callback
    - Test badge styling is distinct

- [x] 8. Implement DynamicValueInput component
  - [x] 8.1 Create DynamicValueInput component
    - Create file: `resources/js/components/client/dynamicValueInput.tsx`
    - Accept props: columnType, condition, value, onChange, validationError
    - Render appropriate input based on columnType
    - _Requirements: 4.1, 4.2, 4.3, 4.4_

  - [x] 8.2 Implement text input rendering
    - Render text input for columnType === 'text'
    - Display validation error below input if present
    - _Requirements: 4.1_

  - [x] 8.3 Implement number input rendering
    - Render number input for columnType === 'number'
    - Set input type="number"
    - _Requirements: 4.1_

  - [x] 8.4 Implement date picker rendering
    - Render single date picker for columnType === 'date' and condition !== 'between'
    - Render two date pickers (from/to) for condition === 'between'
    - _Requirements: 4.4, 4.5_

  - [x] 8.5 Implement select dropdown rendering
    - Render dropdown for columnType === 'select'
    - Populate options from column.options prop
    - _Requirements: 4.2_

  - [x] 8.6 Implement multi-select rendering
    - Render multi-select dropdown for columnType === 'multi-tag'
    - Allow multiple selections
    - _Requirements: 4.3_

  - [~] 8.7 Write property test for type-aware input display
    - **Property 2: Type-Aware Input Display**
    - **Validates: Requirements 4.1, 4.2, 4.3, 4.4**
    - Test that each column type renders correct input type
    - Use fast-check to generate random column types

- [x] 9. Implement FilterConditionRow component
  - [x] 9.1 Create FilterConditionRow component
    - Create file: `resources/js/components/client/filterConditionRow.tsx`
    - Accept props: condition, columns, index, onChange, onRemove, showRemove, validationError
    - Render column dropdown, condition dropdown, value input, and remove button
    - _Requirements: 2.1, 2.2, 5.3_

  - [x] 9.2 Implement column selection logic
    - Render column dropdown with all available columns
    - Enable condition dropdown when column is selected
    - Call onChange when column changes
    - _Requirements: 2.1, 2.2_

  - [x] 9.3 Implement condition selection logic
    - Populate condition dropdown based on selected column type
    - Use CONDITION_OPERATORS mapping
    - Disable condition dropdown until column is selected
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

  - [x] 9.4 Integrate DynamicValueInput
    - Render DynamicValueInput component for value input
    - Pass columnType, condition, value, onChange, validationError
    - _Requirements: 4.1, 4.2, 4.3, 4.4_

  - [x] 9.5 Implement remove button logic
    - Show remove button only if showRemove prop is true
    - Call onRemove when clicked
    - _Requirements: 5.3, 5.4_

  - [~] 9.6 Write property test for type-aware operator display
    - **Property 1: Type-Aware Operator Display**
    - **Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.5**
    - Test that each column type shows correct operators
    - Use fast-check to generate random column types

  - [~] 9.7 Write unit test for column selection enables condition
    - **Property 3: Column Selection Enables Condition**
    - **Validates: Requirements 2.2**
    - Test that condition dropdown is disabled initially
    - Test that condition dropdown is enabled after column selection

- [x] 10. Implement SaveFilterModal component
  - [x] 10.1 Create SaveFilterModal component
    - Create file: `resources/js/components/client/saveFilterModal.tsx`
    - Accept props: open, onOpenChange, onSave
    - Render dialog with filter name input
    - Render Save and Cancel buttons
    - _Requirements: 9.1_

  - [x] 10.2 Implement validation
    - Validate filter name is not empty
    - Display error message if validation fails
    - Prevent save if validation fails
    - _Requirements: 9.5_

  - [x] 10.3 Implement save action
    - Call onSave callback with filter name
    - Close modal on successful save
    - _Requirements: 9.2_

  - [~] 10.4 Write unit test for empty name validation
    - Test that empty filter name shows validation error
    - Test that save button is disabled with empty name

- [x] 11. Implement FilterPanel component
  - [x] 11.1 Create FilterPanel component skeleton
    - Create file: `resources/js/components/client/filterPanel.tsx`
    - Accept props: columns, initialFilters, savedFilters, onApply, onReset, onLoadSavedFilter
    - Set up state: conditions, appliedConditions, hasUnsavedChanges, showSaveModal, validationErrors, selectedSavedFilterId
    - _Requirements: 1.1, 1.2_

  - [x] 11.2 Implement filter condition management
    - Implement addCondition() to add new empty condition row
    - Implement removeCondition(index) to remove specific condition
    - Implement updateCondition(index, field, value) to update condition field
    - Enforce minimum 1 and maximum 10 conditions
    - _Requirements: 5.1, 5.4, 5.5_

  - [x] 11.3 Implement validation logic
    - Create validateConditions() function
    - Validate empty column, condition, or value
    - Validate date format for date columns
    - Validate numeric format for number columns
    - Validate multi-tag has at least one selection
    - Return errors object keyed by condition index
    - _Requirements: 6.5, 12.1, 12.2, 12.3_

  - [x] 11.4 Implement apply filters action
    - Create applyFilters() function
    - Validate all conditions before applying
    - Serialize conditions to JSON
    - Encode JSON and update URL query parameter
    - Use router.get() to trigger Inertia request
    - Clear hasUnsavedChanges flag
    - _Requirements: 6.1, 13.1, 13.4, 17.1_

  - [x] 11.5 Implement reset filters action
    - Create resetFilters() function
    - Clear all conditions (reset to one empty condition)
    - Clear appliedConditions
    - Clear hasUnsavedChanges flag
    - Update URL (remove filters parameter)
    - Trigger Inertia request to load all records
    - _Requirements: 7.1, 7.2, 7.3, 7.4_

  - [x] 11.6 Implement unsaved changes detection
    - Compare conditions with appliedConditions on every change
    - Set hasUnsavedChanges flag if different
    - Display indicator in UI when hasUnsavedChanges is true
    - Clear indicator on apply or reset
    - _Requirements: 11.1, 11.2, 11.3_

  - [x] 11.7 Implement save filter functionality
    - Create saveFilter(name) function
    - Send POST request to /saved-filters with name and conditions
    - Display success notification on success
    - Add new saved filter to savedFilters list
    - Close save modal
    - Handle errors with error notification
    - _Requirements: 9.1, 9.2, 9.4_

  - [x] 11.8 Implement load saved filter functionality
    - Create loadSavedFilter(filterId) function
    - Find saved filter in savedFilters list
    - Populate conditions from saved filter
    - Automatically trigger applyFilters()
    - Set selectedSavedFilterId for tracking
    - _Requirements: 10.2, 10.3, 10.4_

  - [x] 11.9 Implement URL filter loading on mount
    - Extract filters parameter from URL on component mount
    - Decode and parse JSON
    - Populate conditions if valid
    - Mark as applied (set appliedConditions)
    - _Requirements: 17.2, 17.3_

  - [x] 11.10 Render FilterPanel UI
    - Render FilterConditionRow for each condition
    - Render FilterBadge for each applied condition
    - Render "Add More Filter" button (disabled if 10 conditions)
    - Render "Apply" button (disabled if validation errors)
    - Render "Reset" button
    - Render saved filters dropdown
    - Render SaveFilterModal
    - Display unsaved changes indicator
    - Highlight filter button when filters are active
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 6.4, 10.5_

  - [~] 11.11 Write property test for add condition creates row
    - **Property 5: Add Condition Creates Row**
    - **Validates: Requirements 5.1**
    - Test that clicking "Add More Filter" increases condition count by 1

  - [~] 11.12 Write property test for remove condition deletes row
    - **Property 7: Remove Condition Deletes Row**
    - **Validates: Requirements 5.4**
    - Test that clicking remove button decreases condition count by 1

  - [~] 11.13 Write property test for validation blocks application
    - **Property 13: Validation Blocks Application**
    - **Validates: Requirements 12.4**
    - Test that apply button is disabled when validation errors exist

  - [~] 11.14 Write property test for filter serialization round-trip
    - **Property 39: Filter Serialization Round-Trip**
    - **Validates: Requirements 13.1, 13.2, 13.3**
    - Test that serialize then deserialize preserves filter structure
    - Use fast-check to generate random filter configurations

  - [~] 11.15 Write property test for URL encoding round-trip
    - **Property 40: URL Encoding Round-Trip**
    - **Validates: Requirements 17.1, 17.2, 17.3, 13.4**
    - Test that encode in URL then decode restores filters
    - Use fast-check to generate random filter configurations

  - [~] 11.16 Write unit test for badge removal updates filters
    - **Property 18: Badge Removal Updates Filters**
    - **Validates: Requirements 16.3**
    - Test that clicking badge X removes that condition and reapplies

- [x] 12. Integrate FilterPanel into ClientIndexPage
  - [x] 12.1 Update ClientIndexPage component
    - Import FilterPanel component
    - Add savedFilters and filterColumns to Props interface
    - Render FilterPanel above TableClient
    - Pass columns, savedFilters props to FilterPanel
    - Implement onReset callback to navigate to /clients
    - _Requirements: 1.1, 6.1_

  - [~] 12.2 Update Inertia props type definitions
    - Add SavedFilter and FilterColumn types to global Inertia types if needed
    - Ensure type safety for props passed from backend
    - _Requirements: 9.3, 10.1_

  - [~] 12.3 Write integration test for full filter workflow
    - Test: Open panel → Configure filters → Apply → See filtered results → Reset → See all results
    - Verify table updates with filtered data
    - Verify badges appear after apply

  - [~] 12.4 Write integration test for save filter workflow
    - Test: Configure filters → Save with name → Load saved filter → Verify same results
    - Verify saved filter appears in dropdown

- [~] 13. Checkpoint - Ensure frontend tests pass
  - Run frontend tests: `npm run test`
  - Verify all components render correctly
  - Ensure all tests pass, ask the user if questions arise

- [x] 14. Add error handling and notifications
  - [x] 14.1 Implement frontend error notifications
    - Add error notification for failed filter application
    - Add error notification for failed filter save
    - Add error notification for failed saved filter load
    - Add success notification for successful filter save
    - _Requirements: 9.4_

  - [x] 14.2 Implement inline validation error display
    - Display validation errors below input fields in FilterConditionRow
    - Style errors with red text and error icon
    - Clear errors when user corrects input
    - _Requirements: 12.3_

  - [~] 14.3 Add backend error responses
    - Return 422 validation errors with field-specific messages
    - Return 403 for unauthorized saved filter deletion
    - Return 500 for database errors with user-friendly messages
    - Log all errors with context
    - _Requirements: 14.4_

- [x] 15. Performance optimizations
  - [x] 15.1 Add frontend performance optimizations
    - Memoize column and condition options with useMemo
    - Use React.memo for FilterConditionRow and FilterBadge
    - Debounce validation on input change (500ms)
    - _Requirements: 15.1_

  - [~] 15.2 Add backend performance optimizations
    - Eager load relationships (assignee, branch) in ClientController
    - Add pagination to client results (50 per page)
    - Verify database indexes are used (check EXPLAIN output in logs)
    - _Requirements: 15.1, 15.2, 15.3_

  - [~] 15.3 Write performance test for large datasets
    - Create 10,000 test client records
    - Apply various filter combinations
    - Verify queries complete within 2 seconds
    - Check that indexes are used in query plan

- [ ] 16. Final integration and testing
  - [~] 16.1 Manual testing checklist
    - Test all column types with all appropriate operators
    - Test multiple conditions with AND logic
    - Test save and load filter functionality
    - Test URL persistence (bookmark and reload)
    - Test badge removal
    - Test validation for all input types
    - Test reset functionality
    - Test with empty/null values
    - Test with maximum 10 conditions
    - Test error scenarios (network failures, invalid data)

  - [~] 16.2 Run full test suite
    - Run backend tests: `php artisan test`
    - Run frontend tests: `npm run test`
    - Verify all tests pass
    - Fix any failing tests

  - [~] 16.3 Code review and cleanup
    - Review all code for consistency with existing codebase
    - Remove console.log statements
    - Remove commented-out code
    - Ensure proper TypeScript types throughout
    - Ensure proper PHP type hints throughout

- [~] 17. Final checkpoint - Ensure all tests pass
  - Run complete test suite (backend and frontend)
  - Verify migrations run successfully
  - Test feature manually in development environment
  - Ensure all tests pass, ask the user if questions arise

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation at key milestones
- Property tests validate universal correctness properties across all inputs
- Unit tests validate specific examples, edge cases, and integration points
- The implementation follows the existing Interlace CRM patterns: Laravel + Inertia.js + React
- All filter state is managed through URL parameters for shareability
- Backend uses Eloquent query builder for SQL injection prevention
- Frontend uses React hooks for state management
