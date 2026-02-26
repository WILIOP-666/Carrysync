# ⚙️ Workflow & Stage System

## Concept Overview

The Workflow + Stage system is the core engine of the Interlace CRM. It models the lifecycle of a client application (e.g., a student applying to a university) as a series of defined stages.

---

## How It Works

### 1. Workflows (Templates)
A **Workflow** is a reusable template. It defines the sequence of stages an application will go through.
- Created and managed under `/workflows`
- Can be restricted to specific office branches (`accessible_to`)
- Contains an ordered list of **WorkflowStages**

**Example workflow:** `Australian University Application`
```
Stage 1: Consultation  (order: 1)
Stage 2: Documentation (order: 2)
Stage 3: Submission    (order: 3)
Stage 4: Review        (order: 4)
Stage 5: Finalized     (order: 5, is_win_stage: true)
```

### 2. WorkflowStages (Stage Templates)
Each stage in a workflow template defines:
- **Name** (`stages_name`)
- **Order** (`stage_order`) — determines sequence
- **Win Stage** (`is_win_stage`) — if `true`, reaching this stage marks the deal as won
- **Required Documents** — list of document types the client must submit in this stage
- **Active** (`is_active`) — inactive stages are skipped

### 3. ApplicationStages (Live Tracking)
When a client's application is created, the system creates an **ApplicationStage** record for each stage in the workflow. These track the real-time status of each stage:

| Status | Meaning |
|--------|---------|
| `pending` | Stage hasn't started yet |
| `in_progress` | This is the current active stage |
| `completed` | Stage is done |

At any time, only **one** stage should have `status = 'in_progress'`.

---

## Stage Navigation

Stage movement is handled by the `ClientActivityController`:

### Move Forward
- **Route:** `POST /client-applications/{application}/stages/next`
- **Name:** `applications.stages.next`
- Sets current stage to `completed`, advances to next stage (sets it to `in_progress`)
- **Validation:** Before moving forward, the system checks for:
  - Uncompleted required tasks
  - Missing required documents

### Move Backward
- **Route:** `POST /client-applications/{application}/stages/previous`
- **Name:** `applications.stages.previous`
- Reverts current stage to `pending`, goes back to previous stage (sets it to `in_progress`)

---

## Progress Calculation

The application progress percentage is computed in `Application::getProgressPercentageAttribute()`:

```php
$totalStages = WorkflowStages::where('workflow_id', $this->workflow_id)
    ->where('is_active', true)
    ->count();

$completedStages = $this->applicationStages()
    ->where('status', 'completed')
    ->count();

return (int) (($completedStages / $totalStages) * 100);
```

**Special case:** If the application's overall `status` is `'Completed'`, the frontend (`applicationDetailHeader.tsx`) overrides this value and displays `100%`.

---

## Frontend: Activities Timeline

The activities timeline (`activities.tsx`) renders stages as a vertical accordion list:

```
  ● Consultation  [icons: Note | Email | Calendar | Upload]
  │  ┌─────────────────────────────────────────────────────┐
  │  │  Note: Initial consultation done on Feb 2025        │
  │  └─────────────────────────────────────────────────────┘
  │
  ○ Documentation
  │
  ○ Submission
  │
  ○ Review
  │
  ○ Finalized
```

**Stage Icons:**
- `●` (filled circle in primary color) = Current active stage
- `✓` (checkmark on filled circle) = Completed stage
- `○` (empty circle) = Pending stage

**Activity Actions (visible only on current stage):**
| Icon | Action | Modal Opens |
|------|--------|-------------|
| Note | Add a note activity | Note form |
| Email | Log/send an email | Email composer |
| Calendar | Add an appointment | Appointment form |
| Upload | Upload a document | File upload dialog |

---

## Creating a Workflow (Step by Step)

1. Go to **Settings > Workflows** (`/workflows`)
2. Click **"Create Workflow"**
3. Fill in:
   - **Workflow Name**
   - **Accessibility**: All offices OR selected branches
4. Add stages:
   - Enter stage name and order
   - Toggle `is_win_stage` for the final success stage
   - Optionally add required document types per stage
5. Click **Save**

---

## Validation Before Stage Advance

Before moving to the next stage, the system validates:

1. **Tasks:** All tasks linked to the current stage that are marked as `required` must have `status = 'completed'`
2. **Documents:** All `mandatory` documents in the stage's `required_documents` list must be uploaded

If either check fails, a modal is shown with the list of blocking items.

---

## Data Flow Diagram

```
User clicks "Next Stage"
         │
         ▼
POST /client-applications/{id}/stages/next
         │
         ▼
ClientActivityController::moveToNextStage()
         │
         ├── Check required tasks → incomplete? → Return error
         ├── Check required docs  → missing?    → Return error
         │
         ▼
DB Transaction:
  ApplicationStage.current → status = 'completed', completed_at = now()
  ApplicationStage.next    → status = 'in_progress'
         │
         ▼
Return success → Frontend refreshes → New stage auto-expands
```
