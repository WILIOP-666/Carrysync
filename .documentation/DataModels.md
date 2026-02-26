# 🗄️ Data Models & Database

## Overview

The database is **MySQL**, managed via **Laravel Eloquent ORM** with migrations under `database/migrations/`. Models live in `app/Models/`.

> **Note:** The primary key naming convention in this project varies by model. Always check the model's `$primaryKey` property — many use custom keys like `client_id`, `application_id`, `workflow_id`, etc., instead of just `id`.

---

## Core Domain Models

### 1. `Client` — `app/Models/Client.php`
Represents a student or prospect being managed in the CRM.

| Column | Type | Description |
|--------|------|-------------|
| `client_id` | PK | Primary key (auto-generated) |
| `internal_id` | string | Auto-generated: `CLT-{uniqid}` |
| `name` | string | Client's full name |
| `email` | string | Email address |
| `phone` | string | Contact number |
| `dob` | date | Date of birth |
| `status` | string | `active`, `archived`, etc. |
| `priority` | string | Client priority level |
| `rating` | integer | Star rating |
| `assignee_id` | FK → users | Assigned staff member |
| `office_branch_id` | FK → office_branches | Branch handling this client |
| `tags` | string | Comma-separated tag values |
| `added_from` | string | Source of the lead |
| `notes` | text | General notes |

**Relationships:**
- `applications()` → HasMany `Application`
- `educations()` → HasMany `EducationBackground`
- `englishScores()` → HasMany `EnglishTestScore`
- `otherScores()` → HasMany `OtherTestScore`
- `assignee()` → BelongsTo `User`
- `branch()` → BelongsTo `OfficeBranch`

**Scopes:** `scopeActive`, `scopeStatus`, `scopeAssignedTo`, `scopeBranch`

---

### 2. `Application` — `app/Models/Application.php`
A client's application for a specific product/service (e.g., University Application).

| Column | Type | Description |
|--------|------|-------------|
| `application_id` | PK | Primary key |
| `application_name` | string | Human-readable name |
| `client_id` | FK → clients | The client this belongs to |
| `workflow_id` | FK → workflows | The workflow template being used |
| `partner_id` | FK → partners | Associated institution/partner |
| `product_id` | FK → products | Product being applied for |
| `status` | string | Overall status (e.g., active, completed, discontinued) |
| `sales_forecast` | integer | Forecast revenue amount |
| `started_date` | date | When the application was started |

**Relationships:**
- `client()` → BelongsTo `Client`
- `workflow()` → BelongsTo `Workflow`
- `partner()` → BelongsTo `Partner`
- `product()` → BelongsTo `Product`
- `applicationStages()` → HasMany `ApplicationStage`
- `activities()` → HasMany `Activity`
- `currentStage()` → HasOne `ApplicationStage` (where `status = 'in_progress'`)

**Computed Attributes:**
- `progress_percentage` — Calculates `(completed stages / total stages) * 100`

---

### 3. `Workflow` — `app/Models/Workflow.php`
A reusable template that defines the stages an application goes through.

| Column | Type | Description |
|--------|------|-------------|
| `workflow_id` | PK | Primary key |
| `workflow_name` | string | Display name |
| `accessible_to` | string | `all_offices` or `selected_offices` |
| `is_active` | boolean | Whether this workflow is in use |

**Relationships:**
- `stages()` → HasMany `WorkflowStages`
- `activeStages()` → HasMany `WorkflowStages` (filtered, ordered by `stage_order`)
- `offices()` → BelongsToMany `OfficeBranch` via `workflow_offices`
- `partners()` → BelongsToMany `Partner` via `partner_workflows`
- `applications()` → HasMany `Application`

---

### 4. `WorkflowStages` — `app/Models/WorkflowStages.php`
A single stage within a Workflow template.

| Column | Type | Description |
|--------|------|-------------|
| `workflow_stage_id` | PK | Primary key |
| `workflow_id` | FK → workflows | The parent workflow |
| `stages_name` | string | Stage display name |
| `stage_order` | integer | Ordinal position in the workflow |
| `is_active` | boolean | Whether this stage is enabled |
| `is_win_stage` | boolean | If true, reaching this stage = winning the deal |
| `is_required` | boolean | Whether this stage can be skipped |
| `stage_description` | string | Optional description |
| `required_documents` | JSON array | List of required document types |

**Relationships:**
- `workflow()` → BelongsTo `Workflow`
- `documents()` → HasMany `StagesDocument`
- `applicationStages()` → HasMany `ApplicationStage`
- `activities()` → HasMany `Activity`

**Helpers:** `nextStage()`, `previousStage()`, `isFirstStage()`, `isLastStage()`

---

### 5. `ApplicationStage` — `app/Models/ApplicationStage.php`
Tracks the progress of a specific application through each stage of its workflow.

| Column | Type | Description |
|--------|------|-------------|
| `application_id` | FK → applications | The application |
| `stage_id` | FK → workflow_stages | The workflow stage template |
| `status` | string | `pending`, `in_progress`, `completed` |
| `completed_at` | timestamp | When this stage was completed |

---

### 6. `Activity` — `app/Models/Activity.php`
A logged action or event inside an application stage (note, email, document upload, etc.)

| Column | Type | Description |
|--------|------|-------------|
| `id` | PK | Primary key |
| `application_id` | FK → applications | Parent application |
| `stage_id` | FK → workflow_stages | Stage this activity belongs to |
| `type` | string | `note`, `email`, `document`, `appointment` |
| `content` | text | The content of the activity |
| `created_by` | FK → users | Staff member who created it |
| `created_at` | timestamp | When it was created |

**Relationships:**
- `stage()` → BelongsTo `WorkflowStages`
- `attachments()` → HasMany `ActivityAttachment`

---

### 7. `User` — `app/Models/User.php`
CRM staff members.

| Column | Type | Description |
|--------|------|-------------|
| `id` | PK | Primary key |
| `name` | string | Full name |
| `email` | string | Unique email |
| `role_id` | FK → roles | The user's role |
| `office_branch_id` | FK → office_branches | User's home branch |
| `two_factor_secret` | string | 2FA secret (nullable) |

---

### 8. `Task` — `app/Models/Task.php`
A task linked to an application, assignable to team members.

| Column | Type | Description |
|--------|------|-------------|
| `task_id` | PK | Primary key |
| `application_id` | FK → applications | Parent application |
| `title` | string | Task title |
| `description` | text | Task details |
| `status` | string | `todo`, `in_progress`, `completed` |
| `due_date` | date | Deadline |
| `priority` | string | `low`, `medium`, `high` |
| `assignee_id` | FK → users | Assigned user |

---

### 9. Other Supporting Models

| Model | Table | Purpose |
|-------|-------|---------|
| `Partner` | `partners` | Institutions/Agents |
| `PartnerBranch` | `partner_branches` | Sub-branches of a partner |
| `Product` | `products` | Products/courses applied for |
| `ProductType` | `product_types` | Categories for products |
| `OfficeBranch` | `office_branches` | Company's own branches |
| `Notes` | `notes` | Rich-text notes on an application |
| `Attachment` | `attachments` | Files attached to activities/tasks |
| `ComposedEmail` | `composed_emails` | Emails sent from within the system |
| `Role` | `roles` | User roles (staff, manager, etc.) |
| `Permission` | `permissions` | Granular permissions per role |
| `TagsType` | `tags_types` | Categories for tags |
| `TagsItem` | `tags_items` | Individual tag values |
| `DiscontinueReason` | `discontinue_reasons` | Reasons for closing an application |
| `EducationBackground` | `education_backgrounds` | Client's academic history |
| `EnglishTestScore` | `english_test_scores` | IELTS/TOEFL scores |
| `OtherTestScore` | `other_test_scores` | SAT/GRE scores |

---

## Entity Relationship Diagram

```
┌──────────────┐      ┌─────────────────┐      ┌──────────────────┐
│   clients    │──────│  applications   │──────│    workflows     │
│              │1   N│                 │N   1│                  │
└──────────────┘      └────────┬────────┘      └───────┬──────────┘
                               │                        │
                    ┌──────────▼─────────┐   ┌────────▼──────────┐
                    │ application_stages │   │  workflow_stages  │
                    │ (tracks progress) │   │  (stage template) │
                    └──────────┬─────────┘   └────────┬──────────┘
                               │                       │
                    ┌──────────▼─────────┐   ┌────────▼──────────┐
                    │    activities      │   │  stages_documents │
                    └────────────────────┘   └───────────────────┘
```
