# 🗺️ API & Routes Reference

All routes require authentication (`auth` + `verified` middleware) unless marked otherwise.
Routes are defined in `routes/web.php`.

---

## Authentication Routes (`/login`, `/register`, etc.)

| Method | URI | Name | Description |
|--------|-----|------|-------------|
| GET | `/login` | `login` | Show login form |
| POST | `/login` | — | Authenticate user |
| POST | `/logout` | `logout` | Log out user |
| GET | `/forgot-password` | `password.request` | Show forgot password form |
| POST | `/forgot-password` | `password.email` | Send reset link |
| GET | `/reset-password/{token}` | `password.reset` | Show reset form |
| POST | `/reset-password` | `password.store` | Process reset |
| GET | `/invitation/{user}` | `invitation.accept` (Guest) | Accept invitation |
| POST | `/invitation/{user}` | `invitation.store` (Guest) | Register via invitation |

---

## Dashboard

| Method | URI | Name | Description |
|--------|-----|------|-------------|
| GET | `/dashboard` | `dashboard` | Main dashboard page |

---

## Clients (`/clients`)
**Controller:** `App\Http\Controllers\Client\ClientController`

| Method | URI | Name | Description |
|--------|-----|------|-------------|
| GET | `/clients` | `clients.index` | List all clients |
| POST | `/clients` | `clients.store` | Create new client |
| GET | `/clients/{client}/detail` | `clients.show` | View client detail |
| PUT | `/clients/{client}` | `clients.update` | Update client |
| DELETE | `/clients/{client}` | `clients.destroy` | Delete client |

### Education Sub-routes (`/education`)
| Method | URI | Name | Description |
|--------|-----|------|-------------|
| POST | `/education/store/{client}` | `education.store` | Add education record |
| PUT | `/education/update/{id}` | `education.update` | Update education record |
| DELETE | `/education/destroy/{id}` | `education.destroy` | Delete education record |
| POST | `/education/english-score/update` | `education.english-score.update` | Add/Update IELTS/TOEFL score |
| POST | `/education/other-score/update` | `education.other-score.update` | Add/Update other test score |

---

## Client Applications (`/client-applications`)
**Controllers:** `ClientApplicationController`, `ClientActivityController`, `ClientDocumentController`, `ClientNotesController`, `ClientTaskController`

### Application CRUD
| Method | URI | Name | Description |
|--------|-----|------|-------------|
| GET | `/client-applications` | `client-applications.index` | List all applications |
| POST | `/client-applications` | `client-applications.store` | Create application |
| GET | `/client-applications/{app}/detail` | `client-applications.show` | View application |
| PUT | `/client-applications/{app}` | `client-applications.update` | Update application |
| PATCH | `/client-applications/{app}/status` | `client-applications.updateStatus` | Update status only |
| DELETE | `/client-applications/{app}` | `client-applications.destroy` | Delete application |

### Stage Management
| Method | URI | Name | Description |
|--------|-----|------|-------------|
| GET | `/client-applications/{app}/stages` | `applications.stages.index` | Get all stages for an application |
| POST | `/client-applications/{app}/stages/next` | `applications.stages.next` | Move to next stage |
| POST | `/client-applications/{app}/stages/previous` | `applications.stages.previous` | Move to previous stage |

### Activities
| Method | URI | Name | Description |
|--------|-----|------|-------------|
| GET | `/client-applications/{app}/activities` | `applications.activities.index` | Get all activities |
| POST | `/client-applications/{app}/activitynotes` | `applications.activitynotes.create` | Create a note activity |
| PUT | `/client-applications/{app}/activitynotes/{activity}` | `applications.activitynotes.update` | Update a note activity |
| DELETE | `/client-applications/{app}/activitynotes/{activity}` | `applications.activitynotes.delete` | Delete an activity |
| POST | `/client-applications/{app}/activitydocuments` | `applications.activitydocuments.upload` | Upload a document activity |
| POST | `/client-applications/{app}/emails` | `applications.emails.send` | Send an email activity |

### Notes
| Method | URI | Name | Description |
|--------|-----|------|-------------|
| GET | `/client-applications/{app}/notes` | `applications.notes.index` | List notes |
| POST | `/client-applications/{app}/notes` | `applications.notes.store` | Create note |
| PUT | `/client-applications/{app}/notes/{note}` | `applications.notes.update` | Update note |
| DELETE | `/client-applications/{app}/notes/{note}` | `applications.notes.delete` | Delete note |
| POST | `/client-applications/{app}/notes/{note}/toggle-pin` | `applications.notes.toggle-pin` | Pin/unpin a note |

### Documents
| Method | URI | Name | Description |
|--------|-----|------|-------------|
| GET | `/client-applications/{app}/documents` | `applications.documents.index` | List documents |
| POST | `/client-applications/{app}/documents/upload` | `applications.documents.upload` | Upload document |
| DELETE | `/client-applications/{app}/documents/{doc}` | `applications.documents.destroy` | Delete document |

### Tasks
| Method | URI | Name | Description |
|--------|-----|------|-------------|
| GET | `/client-applications/{app}/tasks` | `applications.tasks.index` | List tasks |
| POST | `/client-applications/{app}/tasks` | `applications.tasks.store` | Create task |
| PUT | `/client-applications/{app}/tasks/{task}` | `applications.tasks.update` | Update task |
| DELETE | `/client-applications/{app}/tasks/{task}` | `applications.tasks.destroy` | Delete task |
| GET | `/client-applications/{app}/tasks-users` | `applications.tasks.users` | Get assignable users |
| POST | `/client-applications/{app}/tasks/{task}/attachments` | `applications.tasks.attachments.upload` | Attach file to task |
| DELETE | `/client-applications/{app}/tasks/{task}/attachments/{att}` | `applications.tasks.attachments.delete` | Remove task attachment |

### Attachment Downloads
| Method | URI | Name | Description |
|--------|-----|------|-------------|
| GET | `/attachments/{attachment}/download` | `attachments.download` | Download a single attachment |
| GET | `/activities/{activity}/attachments/download` | `activities.attachments.download-all` | Download all attachments of an activity |

---

## Partners (`/partners`)
**Controller:** `PartnersController`

| Method | URI | Name | Description |
|--------|-----|------|-------------|
| GET | `/partners` | `partners.index` | List partners |
| POST | `/partners` | `partners.store` | Create partner |
| GET | `/partners/{partner}/detail` | `partners.show` | View partner |
| GET | `/partners/{partner}/edit` | `partners.edit` | Edit form |
| PUT | `/partners/{partner}` | `partners.update` | Update partner |
| DELETE | `/partners/{partner}` | `partners.destroy` | Delete partner |

---

## Products (`/products`)
**Controller:** `ProductController`

| Method | URI | Name | Description |
|--------|-----|------|-------------|
| GET | `/products` | `products.index` | List products |
| POST | `/products` | `products.store` | Create product |
| GET | `/products/{product}/edit` | `products.edit` | Edit product |
| PUT | `/products/{product}` | `products.update` | Update product |
| DELETE | `/products/{product}` | `products.destroy` | Delete product |

---

## Workflows (`/workflows`)
**Controller:** `WorkflowController`

| Method | URI | Name | Description |
|--------|-----|------|-------------|
| GET | `/workflows` | `workflows.index` | List workflows |
| GET | `/workflows/create` | `workflows.create` | Create form |
| POST | `/workflows` | `workflows.store` | Create workflow |
| GET | `/workflows/{workflow}/edit` | `workflows.edit` | Edit form |
| PUT | `/workflows/{workflow}` | `workflows.update` | Update workflow |
| PATCH | `/workflows/{workflow}/toggle-status` | `workflows.toggle-status` | Activate/deactivate |

---

## Tasks (`/tasks`)
**Controller:** `TaskController`

| Method | URI | Name | Description |
|--------|-----|------|-------------|
| GET | `/tasks` | `tasks.index` | List all tasks |
| POST | `/tasks` | `tasks.store` | Create task |
| GET | `/tasks/{task}/detail` | `tasks.show` | View task |
| PUT | `/tasks/{task}` | `tasks.update` | Update task |
| DELETE | `/tasks/{task}` | `tasks.destroy` | Delete task |

---

## Users & Access Control

### Users (`/users`) — `UserTeamController`
| Method | URI | Name | Description |
|--------|-----|------|-------------|
| GET | `/users` | `users.index` | List users |
| POST | `/users` | `users.store` | Create/invite user |
| PUT | `/users/{user}` | `users.update` | Update user |
| POST | `/users/{user}/resend` | `users.resend` | Resend invitation |
| DELETE | `/users/{user}` | `users.destroy` | Delete user |

### Roles (`/roles`) — `RolesController`
| Method | URI | Name | Description |
|--------|-----|------|-------------|
| GET | `/roles` | `roles.index` | List roles |
| POST | `/roles` | `roles.store` | Create role |
| GET | `/roles/{role}` | `roles.show` | View role |
| PUT | `/roles/{role}` | `roles.update` | Update role |
| DELETE | `/roles/{role}` | `roles.destroy` | Delete role |
| POST | `/roles/bulk-delete` | `roles.bulkDestroy` | Bulk delete |

### Permissions (`/permissions`) — `PermissionController`
| Method | URI | Name | Description |
|--------|-----|------|-------------|
| GET | `/permissions` | `permissions.index` | List permissions |
| POST | `/permissions/store` | `permissions.store` | Create permission |
| PUT | `/permissions/{permission}` | `permissions.update` | Update permission |
| DELETE | `/permissions/{permission}` | `permissions.destroy` | Delete permission |

---

## Other Modules

| Module | Route Prefix | Controller |
|--------|-------------|------------|
| Companies/Branches | `/companys` | `OfficeBranchController` |
| Tags | `/tags` | `TagController` |
| Service Settings | `/service-settings` | `ServiceSettingsController` |
| Manage Email | `/manage-email` | `ComposedEmailController` |
| Settings (Profile / Password) | `/settings/...` | `Settings\ProfileController`, etc. |
