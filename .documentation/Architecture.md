# 🏗️ Architecture Overview

## Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| **Backend Framework** | Laravel | 12.44.0 |
| **PHP** | PHP | 8.2.12 |
| **Frontend Framework** | React | 19.1.0 |
| **SPA Bridge** | Inertia.js | 2.0.17 |
| **Styling** | Tailwind CSS | 4.1.x |
| **Database** | MySQL | — |
| **Type Safety** | TypeScript | — |
| **Build Tool** | Vite | — |
| **Testing (PHP)** | Pest / PHPUnit | 3.8 / 11.5 |
| **Route Generation** | Ziggy | 2.6.0 |
| **Code Style** | Laravel Pint / Prettier | — |

---

## System Architecture

The Interlace CRM is a **Monolithic SPA** using the **Laravel + Inertia.js + React** stack. This means:

- **No separate REST API**. The backend (Laravel) directly renders React page components via Inertia.
- **Inertia.js** acts as the glue between the backend and frontend, passing PHP data as React props and handling navigation without full page reloads.
- **Ziggy** generates type-safe route helpers that can be called directly from TypeScript.

```
┌─────────────────────────────────────────────────────────────┐
│                    USER'S BROWSER                           │
│                                                             │
│   ┌─────────────────────────────────────────────────────┐   │
│   │                  React Application                  │   │
│   │   Pages (TSX)  ←→  Components  ←→  Contexts/Hooks  │   │
│   └──────────────────────┬──────────────────────────────┘   │
│                          │  Inertia.js                       │
└──────────────────────────┼──────────────────────────────────┘
                           │ HTTP (web.php routes)
┌──────────────────────────┼──────────────────────────────────┐
│                 LARAVEL BACKEND                              │
│                          │                                   │
│   ┌──────────────────────▼──────────────────────────────┐   │
│   │              HTTP Controllers                        │   │
│   │  (app/Http/Controllers/)                            │   │
│   └──────────────────────┬──────────────────────────────┘   │
│                          │                                   │
│   ┌──────────────────────▼──────────────────────────────┐   │
│   │           Eloquent Models / Services                 │   │
│   │  (app/Models/, app/Services/)                       │   │
│   └──────────────────────┬──────────────────────────────┘   │
│                          │                                   │
│   ┌──────────────────────▼──────────────────────────────┐   │
│   │                 MySQL Database                       │   │
│   └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

---

## Request Lifecycle

1. **User Action**: User clicks a button or navigates in the React app.
2. **Inertia Request**: Inertia.js sends an XHR/fetch request to a Laravel route.
3. **Middleware**: Laravel middleware (`auth`, `verified`) checks authentication.
4. **Controller**: The Route dispatches the request to the relevant Controller method.
5. **Model / Service**: The Controller uses Eloquent Models to query/mutate the database.
6. **Response**: 
   - For page loads: The controller returns `Inertia::render('PageName', [...data...])` which renders the React component with the given props.
   - For actions: The controller returns `redirect()->back()->with('success', 'message')` which triggers a flash message.
7. **Notification**: The `NotificationContext` listens for `flash.success` or `flash.error` from Inertia and automatically displays a banner.

---

## Local Development Setup

```bash
# Start the Laravel backend (PHP dev server)
php artisan serve

# Start the Vite frontend build watcher (in another terminal)
npm run dev
```

The app will be available at `http://127.0.0.1:8000`.

---

## Key Configuration Files

| File | Purpose |
|------|---------|
| `.env` | Environment variables (DB credentials, APP_KEY, etc.) |
| `vite.config.ts` | Vite bundler configuration |
| `tsconfig.json` | TypeScript path aliases (`@/` → `resources/js/`) |
| `components.json` | Shadcn/UI component configuration |
| `routes/web.php` | All application routes |
| `config/` | Laravel configuration (database, mail, filesystems, etc.) |
