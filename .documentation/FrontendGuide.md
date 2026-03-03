# 🎨 Frontend Developer Guide

## Overview

The frontend is built with **React 19 + TypeScript** and served via **Inertia.js**. All frontend code lives under `resources/js/`.

---

## Directory Structure

```
resources/js/
├── app.tsx              # Root React app entry point — sets up Inertia
├── ssr.tsx              # Server-side rendering entry
├── pages/               # Full page components (Inertia renders these)
│   ├── dashboard.tsx
│   ├── clients/
│   │   ├── index.tsx    # Client list page
│   │   ├── detail.tsx   # Client detail page (tabs: Applications, Profile, etc.)
│   │   ├── applicationTab/
│   │   │   └── applicationDetail/
│   │   │       ├── activities.tsx    # Activities tab component
│   │   │       ├── task.tsx          # Task tab component
│   │   │       └── types.ts          # Shared TypeScript types
│   ├── partners/
│   ├── products/
│   ├── Workflow/
│   ├── task/
│   ├── team/
│   └── settings/
├── components/          # Reusable components
│   ├── ui/              # Atomic building blocks (Button, Input, Dialog, etc.)
│   ├── common/          # Shared utility components (banner, etc.)
│   ├── client/          # Client-specific components
│   │   ├── table-client.tsx
│   │   ├── addProspectModal.tsx
│   │   ├── editProspectModal.tsx
│   │   ├── filterBar.tsx
│   │   ├── applicationComponent/
│   │   │   ├── applicationDetailHeader.tsx   # Progress bar, stage nav
│   │   │   ├── addApplication.tsx
│   │   │   ├── editApplication.tsx
│   │   │   └── applicationDetailComponent/
│   │   │       ├── activitiesComponent/      # Activity cards, modals
│   │   │       ├── taskComponent/            # Task table, workflow tabs
│   │   │       ├── notesComponent/
│   │   │       ├── educationComponent/
│   │   │       └── timeline.tsx
│   └── workflow/
├── contexts/            # Global React state providers
│   ├── NotificationContext.tsx
│   └── ConfirmationContext.tsx
├── hooks/               # Custom React hooks
│   ├── use-permission.ts
│   ├── use-mobile.tsx
│   └── ...
├── layouts/             # App layout wrappers
├── lib/                 # Utility functions
├── types/               # Global TypeScript type definitions
└── routes/              # Ziggy route type definitions
```

---

## Pages (Inertia Pages)

Each file under `pages/` corresponds to a screen. Inertia renders these by matching the path string passed to `Inertia::render()` in controllers.

### Key Pages

| File | Rendered by Controller | Description |
|------|----------------------|-------------|
| `pages/clients/index.tsx` | `ClientController@index` | Client list with filters and table |
| `pages/clients/detail.tsx` | `ClientController@show` | Client detail with Applications, Profile, Education tabs |
| `pages/dashboard.tsx` | Route closure | Main dashboard |
| `pages/Workflow/Index.tsx` | `WorkflowController@index` | Workflow list |
| `pages/Workflow/Create.tsx` | `WorkflowController@create` | Create workflow form |
| `pages/partners/index.tsx` | `PartnersController@index` | Partner list |
| `pages/task/index.tsx` | `TaskController@index` | Task list |
| `pages/team/index.tsx` | `UserTeamController@index` | Team management |

---

## Component Architecture

### 1. `pages/clients/detail.tsx` — The Client Detail Hub

This is the most complex page. It manages:
- A **tab switcher** (`Profile`, `Applications`, `Education`, `Documents`)
- Within the **Applications** tab, when a user selects an application, it renders the **Application Detail** view with sub-tabs: `Activities`, `Documents`, `Tasks`, `Notes`, `Schedule Payment`
- Stage navigation (back/forward) is handled via the `ApplicationDetailHeader` component

**Pattern:** The `detail.tsx` page holds the top-level state (selected application, active tab) and passes it down via props.

### 2. `components/client/applicationComponent/applicationDetailHeader.tsx`
Renders the application header card with:
- Application name and status badge
- Progress bar (calculated from stage completion)
- Stage navigation buttons (Previous / Next stage)
- Application metadata (Partner, Product, Started Date, Forecast)

### 3. `pages/clients/applicationTab/applicationDetail/activities.tsx`
The **Activities** tab inside the application detail. Renders:
- A **timeline-style accordion** of all stages in the application
- Each stage shows its status (completed ✓, current ●, pending ○)
- The current stage auto-expands and shows activity logs
- Supports logging notes, emails, calendar events, and document uploads

---

## Contexts (Global State)

Both contexts are provided at the app root level (in `app.tsx` or the layout).

### `NotificationContext` — `resources/js/contexts/NotificationContext.tsx`

Shows a sliding banner notification at the top of the screen.

```tsx
import { useNotification } from '@/contexts/NotificationContext';

const { showNotification } = useNotification();

// Show a success notification
showNotification('success', 'Client saved successfully!');

// Show an error notification
showNotification('error', 'Something went wrong.');
```

**Auto-flash:** The context also automatically reads `flash.success` and `flash.error` from Laravel's session flash data (via Inertia props) and displays them automatically.

---

### `ConfirmationContext` — `resources/js/contexts/ConfirmationContext.tsx`

Renders a confirmation modal before destructive actions.

```tsx
import { useConfirmation } from '@/contexts/ConfirmationContext';

const { confirm } = useConfirmation();

confirm({
    title: 'Delete Application',
    description: 'Are you sure you want to delete this application? This action cannot be undone.',
    confirmText: 'Delete',
    variant: 'destructive',  // turns confirm button red
    onConfirm: () => {
        // your delete logic here
    }
});
```

**Variants:**
- `'default'` — Standard blue confirm button
- `'destructive'` — Red confirm button (for deletions)

---

## Custom Hooks

| Hook | File | Purpose |
|------|------|---------|
| `usePermission` | `hooks/use-permission.ts` | Check if current user has a specific permission |
| `useMobile` | `hooks/use-mobile.tsx` | Detect mobile viewport |
| `useInitials` | `hooks/use-initials.tsx` | Generate initials from a name string |
| `useClipboard` | `hooks/use-clipboard.ts` | Copy-to-clipboard utility |
| `useTwoFactorAuth` | `hooks/use-two-factor-auth.ts` | 2FA setup flow |
| `useAppearance` | `hooks/use-appearance.tsx` | Dark/light mode toggle |

### Usage: `usePermission`
```tsx
import { usePermission } from '@/hooks/use-permission';

const { hasPermission } = usePermission();

if (hasPermission('delete-applications')) {
    // show delete button
}
```

---

## Navigation Configuration

The sidebar navigation items are defined in:

**`resources/js/components/nav-config.ts`**

To **add a new menu item**, edit the `mainNavItems` array:
```ts
import { YourIcon } from 'lucide-react';

// Add to mainNavItems array:
{
    title: 'My New Module',
    href: '/my-module',   // or use a Ziggy route: myRoute().url
    icon: YourIcon,
}
```

For a **dropdown group**:
```ts
{
    title: 'Reports',
    icon: ChartPie,
    items: [
        { title: 'Sales Report', href: '/reports/sales' },
        { title: 'Client Report', href: '/reports/clients' },
    ]
}
```

---

## TypeScript Path Aliases

The `@/` alias maps to `resources/js/`. Configured in `tsconfig.json`.

```ts
// Instead of:
import { Button } from '../../../components/ui/button';
// Use:
import { Button } from '@/components/ui/button';
```

---

## Making API Calls (Inertia vs Axios)

### For full page navigations (the most common):
```tsx
import { router } from '@inertiajs/react';

// Navigate to a page
router.visit('/clients');

// Submit a form
router.post('/client-applications', formData, {
    onSuccess: () => showNotification('success', 'Created!'),
    onError: (errors) => showNotification('error', 'Failed.'),
});

// Delete
router.delete(`/client-applications/${id}`, {
    onSuccess: () => showNotification('success', 'Deleted!'),
});
```

### For background data fetches (AJAX without page reload):
```tsx
import axios from 'axios';

const response = await axios.get(`/client-applications/${applicationId}/activities`);
// Use response.data
```

> Use `router` (Inertia) for form submissions and navigations. Use `axios` for fetching supplementary data (like lists for dropdowns) without navigating.
