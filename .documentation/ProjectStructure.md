# 📋 Project Structure & Map

This document explains where different parts of the Interlace CRM application reside. Understanding this "map" will help you find where to make changes or where to add new features.

---

## Root Directory

```
interlace-crm/
├── .documentation/      ← 📖 You are here — developer docs
├── app/                 ← 🏗️ Laravel backend (PHP)
├── resources/           ← 🎨 Frontend assets (React/TSX + CSS)
├── routes/              ← 🛣️ Route definitions
├── database/            ← 🗄️ Migrations, seeders, factories
├── config/              ← ⚙️ Laravel config files
├── public/              ← 🌐 Publicly accessible files
├── tests/               ← 🧪 Pest / PHPUnit tests
├── .env                 ← 🔑 Environment variables (not in git)
├── vite.config.ts       ← 📦 Vite bundler config
├── tsconfig.json        ← 🔷 TypeScript config (includes path aliases)
└── package.json         ← 📦 Node.js dependencies
```

---

## Backend: `app/`

```
app/
├── Http/
│   ├── Controllers/
│   │   ├── Client/
│   │   │   ├── ClientController.php          ← Client CRUD, education
│   │   │   ├── ClientApplicationController.php ← Application CRUD
│   │   │   ├── ClientActivityController.php  ← Activities, stages, emails
│   │   │   ├── ClientDocumentController.php  ← Document management
│   │   │   ├── ClientNotesController.php     ← Notes management
│   │   │   └── ClientTaskController.php      ← Task management
│   │   ├── WorkflowController.php            ← Workflow CRUD + stages
│   │   ├── ApplicationController.php         ← Application list (global)
│   │   ├── PartnersController.php
│   │   ├── ProductController.php
│   │   ├── TaskController.php
│   │   ├── UserTeamController.php            ← User management + invitations
│   │   ├── RolesController.php
│   │   ├── PermissionController.php
│   │   ├── OfficeBranchController.php
│   │   ├── TagController.php
│   │   ├── ServiceSettingsController.php
│   │   └── ComposedEmailController.php
│   └── Middleware/
│       └── ...
├── Models/
│   ├── Client.php
│   ├── Application.php
│   ├── ApplicationStage.php
│   ├── Workflow.php
│   ├── WorkflowStages.php
│   ├── Activity.php
│   ├── Task.php
│   ├── User.php
│   ├── Partner.php
│   ├── Product.php
│   ├── Notes.php
│   └── ... (see DataModels.md for full list)
└── Services/
    └── ...
```

---

## Frontend: `resources/js/`

```
resources/js/
├── pages/                ← Full-page Inertia components
│   ├── dashboard.tsx
│   ├── clients/
│   │   ├── index.tsx     ← Client list page
│   │   ├── detail.tsx    ← Client detail page (main hub)
│   │   ├── applicationTab/
│   │   │   └── applicationDetail/
│   │   │       ├── activities.tsx   ← Activities tab
│   │   │       ├── task.tsx         ← Task tab
│   │   │       └── types.ts         ← Shared TS types for this area
│   │   └── documentsTab/
│   ├── Workflow/
│   │   ├── Index.tsx
│   │   ├── Create.tsx
│   │   └── edit.tsx
│   ├── partners/
│   ├── products/
│   ├── task/
│   ├── team/
│   ├── settings/
│   └── auth/             ← Login, Register, etc.
│
├── components/            ← Reusable building blocks
│   ├── ui/               ← Atomic components (from shadcn/ui)
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── dialog.tsx
│   │   ├── badge.tsx
│   │   ├── skeleton.tsx
│   │   ├── confirmation-dialog.tsx
│   │   └── ...
│   ├── common/           ← Utility components
│   │   └── banner-notification.tsx
│   ├── client/
│   │   ├── table-client.tsx          ← Client list table
│   │   ├── addProspectModal.tsx      ← Add client modal
│   │   ├── editProspectModal.tsx     ← Edit client modal
│   │   ├── filterBar.tsx
│   │   └── applicationComponent/
│   │       ├── applicationDetailHeader.tsx    ← Header with progress bar
│   │       ├── addApplication.tsx
│   │       ├── editApplication.tsx
│   │       └── applicationDetailComponent/
│   │           ├── activitiesComponent/
│   │           │   ├── ActivityCard.tsx
│   │           │   └── ...
│   │           ├── taskComponent/
│   │           │   ├── taskTable.tsx
│   │           │   └── workflowTabs.tsx
│   │           ├── notesComponent/
│   │           ├── educationComponent/
│   │           └── timeline.tsx
│   ├── nav-config.ts     ← Sidebar navigation items ⭐
│   ├── app-sidebar.tsx   ← Sidebar layout
│   ├── app-header.tsx    ← Top header bar
│   └── breadcrumbs.tsx
│
├── contexts/             ← Global React state
│   ├── NotificationContext.tsx  ← Banner notifications ⭐
│   └── ConfirmationContext.tsx  ← Confirm modals ⭐
│
├── hooks/                ← Custom React hooks
│   ├── use-permission.ts
│   ├── use-mobile.tsx
│   └── ...
│
├── layouts/              ← Page layout wrappers
├── lib/                  ← Utility functions
└── types/                ← Global TypeScript types
```

---

## Routes: `routes/`

| File | Purpose |
|------|---------|
| `routes/web.php` | All application routes (ALL routes are here) |
| `routes/settings.php` | Settings-specific routes (profile, password) |
| `routes/console.php` | Artisan console command routes |

---

## Database: `database/`

| Folder | Content |
|--------|---------|
| `migrations/` | 43 migration files (timestamped, run via `php artisan migrate`) |
| `seeders/` | 14 seeder files for test/initial data |
| `factories/` | Model factories for testing |

---

## Quick Reference: "Where do I go to..."

| Task | Location |
|------|----------|
| Change Client list table columns | `resources/js/components/client/table-client.tsx` |
| Modify the client detail page layout | `resources/js/pages/clients/detail.tsx` |
| Change application progress bar | `resources/js/components/client/applicationComponent/applicationDetailHeader.tsx` |
| Edit activities timeline | `resources/js/pages/clients/applicationTab/applicationDetail/activities.tsx` |
| Add a new sidebar menu item | `resources/js/components/nav-config.ts` |
| Change app-wide colors | `resources/css/app.css` |
| Add a new route | `routes/web.php` |
| Add a new controller | `app/Http/Controllers/` |
| Add a new Eloquent model | `app/Models/` + `database/migrations/` |
| Add a new frontend page | `resources/js/pages/` (path matches `Inertia::render('path')`) |
| Use the notification banner | Import `useNotification` from `@/contexts/NotificationContext` |
| Show a confirm dialog | Import `useConfirmation` from `@/contexts/ConfirmationContext` |
