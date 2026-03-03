# Interlace CRM - Component Usage Guide

This guide covers the high-level, shared components you will interact with most frequently as a developer.

---

## 🌟 Core UI Principles

- **Clarity:** Every action should be clear to the user. Use descriptive button labels (not just "OK").
- **Consistency:** Use the same component for the same type of action (e.g., all deletions use the same confirmation modal style).
- **Feedback:** Always provide feedback when an action is successful or has failed — use `showNotification`.
- **Safety:** Always confirm before destructive actions using `useConfirmation`.

---

## 📢 Notifications (Banner)

We use a global notification system to show success or error banners at the top of the screen.

**Context:** `resources/js/contexts/NotificationContext.tsx`
**Component:** `resources/js/components/common/banner-notification.tsx`

### Usage:
```tsx
import { useNotification } from '@/contexts/NotificationContext';

export default function MyComponent() {
    const { showNotification } = useNotification();

    const handleSave = async () => {
        try {
            // ... save logic
            showNotification('success', 'Saved successfully!');
        } catch {
            showNotification('error', 'Something went wrong.');
        }
    };
}
```

### Types:
- `'success'` — Green banner with checkmark
- `'error'` — Red banner with X icon

### Auto-dismiss:
Notifications disappear automatically after **5 seconds**. The user can also dismiss manually.

### Inertia Flash:
If your backend returns `->with('success', '...')` or `->with('error', '...')`, the notifications will appear automatically without any extra frontend code.

---

## ❓ Confirmation Modals (Pop-ups)

Before any permanent or destructive action, always ask for confirmation.

**Context:** `resources/js/contexts/ConfirmationContext.tsx`
**Component:** `resources/js/components/ui/confirmation-dialog.tsx`

### Usage:
```tsx
import { useConfirmation } from '@/contexts/ConfirmationContext';

export default function MyComponent() {
    const { confirm } = useConfirmation();

    const handleDelete = (id: string) => {
        confirm({
            title: 'Delete Application',
            description: 'Are you sure? This action cannot be undone.',
            confirmText: 'Delete',       // Optional, default: "Confirm"
            cancelText: 'Cancel',        // Optional, default: "Cancel"
            variant: 'destructive',       // Makes confirm button red
            onConfirm: () => {
                router.delete(`/client-applications/${id}`);
            }
        });
    };
}
```

### Variants:
| Variant | Button Color | When to Use |
|---------|-------------|-------------|
| `'default'` | Blue | Standard confirmations, status changes |
| `'destructive'` | Red | Deletions, irreversible actions |

---

## 📑 Tables & Pagination

Tables display lists of data. Standardized across the app with sorting and pagination.

### Features:
1. **Sorting:** Click column headers to sort ascending/descending
2. **Select All:** Checkbox at the top selects all visible items
3. **Bulk Actions:** Appear when items are selected
4. **Pagination:** Page numbers at the bottom; configurable per-page count

### Key Table Components:
- `resources/js/components/client/table-client.tsx` — Client list table
- `resources/js/components/client/applicationComponent/applicationDetailComponent/taskComponent/taskTable.tsx` — Task table

---

## 📝 Rich Text Editor

Used for notes and longer descriptions with formatting.

**Component:** `resources/js/components/RichTextEditor.tsx`

### Features:
- Bold, Italic, Underline
- Bullet and numbered lists
- Undo/Redo
- Auto-saves content as HTML string

### Usage:
```tsx
import RichTextEditor from '@/components/RichTextEditor';

<RichTextEditor
    content={noteContent}
    onChange={(html) => setNoteContent(html)}
/>
```

---

## 📁 File Upload (Dropzone)

**Component:** `resources/js/components/Dropzone.tsx`

### Features:
- Drag-and-drop or click-to-browse
- Visual feedback when file is dragged over
- Validates file types and size limits
- Returns file object for form submission

---

## 🧩 Breadcrumbs

Located at the top of the page, showing the user their current location.

**Component:** `resources/js/components/breadcrumbs.tsx`

**Example:** `Clients > John Doe > Consultation Application > Activities`

---

## 🔔 AppTooltip

A wrapper around a tooltip that appears on hover to explain icons and buttons.

**Component:** `resources/js/components/ui/app-tooltip.tsx`

### Usage:
```tsx
import { AppTooltip } from '@/components/ui/app-tooltip';

<AppTooltip message="Upload Document">
    <button onClick={handleUpload}>
        <IconAssets name="upload-outline" />
    </button>
</AppTooltip>
```

---

## 🖼️ IconAssets

A centralized icon component wrapper that uses named icon strings.

**Component:** `resources/js/components/icon-assets.tsx`

### Usage:
```tsx
import { IconAssets } from '@/components/icon-assets';

<IconAssets name="upload-outline" />
<IconAssets name="note-outline" />
<IconAssets name="email-outline" />
<IconAssets name="calendar-outline" />
```

---

## 💡 Best Practices

1. **Don't reinvent the wheel:** Check `@/components/ui` and `@/components/common` before building new components.
2. **Use descriptive confirmations:** Modal titles like "Delete Application" instead of "Warning".
3. **Handle loading states:** Disable buttons while async operations run to prevent double-submission.
4. **Always show feedback:** Every user action should result in a notification (success or error).
5. **Use TypeScript:** Define proper types/interfaces for all props.
