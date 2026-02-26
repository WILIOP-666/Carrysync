# User Interface (UI) Component Library

All atomic UI components live in `resources/js/components/ui/`. These are the building blocks used throughout the application. Most are based on **shadcn/ui** with customizations.

---

## 🔠 Text & Inputs

| Component | File | Usage |
|-----------|------|-------|
| `Input` | `ui/input.tsx` | Single-line text field (names, emails, etc.) |
| `Textarea` | `ui/textarea.tsx` | Multi-line text input for longer content |
| `Checkbox` | `ui/checkbox.tsx` | Yes/No tick boxes, item selection |
| `Switch` | `ui/switch.tsx` | Toggle On/Off for settings |
| `Label` | `ui/label.tsx` | Accessible label for form fields |
| `Select` | `ui/select.tsx` | Standard dropdown selector |

---

## 🔘 Buttons & Clickables

| Component | File | Usage |
|-----------|------|-------|
| `Button` | `ui/button.tsx` | Standard action button — supports `variant` and `size` props |
| `DropdownMenu` | `ui/dropdown-menu.tsx` | Button that opens a list of options |
| `ToggleGroup` | `ui/toggle-group.tsx` | Row of buttons where one can be selected at a time |

### Button Variants:
```tsx
import { Button } from '@/components/ui/button';

// Primary (default)
<Button>Save</Button>

// Destructive (red — for delete)
<Button variant="destructive">Delete</Button>

// Outline (bordered)
<Button variant="outline">Cancel</Button>

// Ghost (transparent)
<Button variant="ghost">Settings</Button>

// Sizes
<Button size="sm">Small</Button>
<Button size="lg">Large</Button>
```

---

## 🧭 Navigation

| Component | File | Usage |
|-----------|------|-------|
| Sidebar | `app-sidebar.tsx` | Main left navigation — configured in `nav-config.ts` |
| Tabs | `ui/tabs.tsx` | Switch between sections on a single page |
| Pagination | `ui/pagination.tsx` | Navigate between pages of data |
| Breadcrumb | `breadcrumbs.tsx` | Path indicator at the top of the screen |

---

## 📦 Containers & Cards

| Component | File | Usage |
|-----------|------|-------|
| `Card` | `ui/card.tsx` | White box with shadow for grouping info |
| `Dialog` | `ui/dialog.tsx` | Modal window — for forms or alerts |
| `Sheet` | `ui/sheet.tsx` | Panel that slides in from the side |
| `Separator` | `ui/separator.tsx` | Horizontal/vertical divider line |
| `Popover` | `ui/popover.tsx` | Small contextual overlay |
| `ScrollArea` | `ui/scroll-area.tsx` | Scrollable container with custom scrollbar |

---

## 🎨 Feedback & Status

| Component | File | Usage |
|-----------|------|-------|
| `Badge` | `ui/badge.tsx` | Status label (e.g., "Active", "Pending") |
| `AppTooltip` | `ui/app-tooltip.tsx` | Hover tooltip for icons and buttons |
| `Skeleton` | MUI + `ui/skeleton.tsx` | Loading placeholder animation |
| `BannerNotification` | `common/banner-notification.tsx` | Global success/error banner |
| `ConfirmationDialog` | `ui/confirmation-dialog.tsx` | "Are you sure?" modal |
| `Progress` | `ui/progress.tsx` | Progress bar (used in application progress) |

### Badge Usage:
```tsx
import { Badge } from '@/components/ui/badge';

<Badge variant="default">Active</Badge>
<Badge variant="destructive">Discontinued</Badge>
<Badge variant="outline">Pending</Badge>
<Badge variant="secondary">In Review</Badge>
```

---

## 🌍 Special Selectors

| Component | Description |
|-----------|-------------|
| Country Dropdown | Searchable country list |
| Currency Select | Currency selector for financial fields |
| Searchable Select | Dropdown with type-to-filter functionality |
| Color Selector | Color picker (used in tags) |

---

## 💬 Form Helpers

| Component | File | Usage |
|-----------|------|-------|
| `InputError` | `input-error.tsx` | Red validation error text below a field |
| `AlertError` | `alert-error.tsx` | Full alert box for form-level errors |
| `RichTextEditor` | `RichTextEditor.tsx` | WYSIWYG editor for notes/descriptions |
| `Dropzone` | `Dropzone.tsx` | Drag-and-drop file upload area |

### Form Pattern:
```tsx
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import InputError from '@/components/input-error';

<div>
    <Label htmlFor="name">Client Name</Label>
    <Input
        id="name"
        value={name}
        onChange={(e) => setName(e.target.value)}
    />
    {errors.name && <InputError message={errors.name} />}
</div>
```

---

## 🏷️ Adding New UI Components

Before creating a new component:
1. Check `resources/js/components/ui/` for an existing one
2. Check `resources/js/components/common/` for shared wrappers
3. If truly new, create it in the `ui/` folder and document it here
4. Keep components **stateless and prop-driven** where possible
