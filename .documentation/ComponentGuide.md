# Interlace CRM - Component Usage Guide

Welcome to the Interlace CRM component documentation. This guide is designed to help you understand the reusable parts of our application and how to use them to maintain a consistent and professional user interface.

## 🌟 Core UI Principles
- **Clarity:** Every action should be clear to the user.
- **Consistency:** Use the same component for the same type of action (e.g., all deletions should use the same confirmation style).
- **Feedback:** Always provide feedback when an action is successful or has failed.

---

## 📢 Notifications (Banners)
We use a global notification system to show success or error messages at the top of the screen.

### How to use:
When an action is successful (like saving a document), you call the "Show Notification" command.

**Example usage in code:**
```javascript
const { showNotification } = useNotification();

// To show a success message:
showNotification('success', 'Document saved successfully!');

// To show an error message:
showNotification('error', 'There was a problem saving the document.');
```

**What the user sees:**
A sliding banner appears at the top of the screen with a green (success) or red (error) background. It stays for 5 seconds and then disappears automatically.

---

## ❓ Confirmation Modals (Pop-ups)
Before doing something permanent, like deleting a record, we always ask for confirmation.

### How to use:
We have a global "Confirm" command that will pop up a window asking the user if they are sure.

**Example usage in code:**
```javascript
const { confirm } = useConfirmation();

confirm({
    title: 'Delete Document',
    description: 'Are you sure you want to delete this? This action cannot be undone.',
    confirmText: 'Delete',
    variant: 'destructive', // Makes the button red
    onConfirm: () => {
        // Logic to delete the item
    }
});
```

**Types of variants:**
- `primary`: Standard blue button (for normal confirmations).
- `destructive`: Red button (for deletions or dangerous actions).

---

## 📑 Tables & Pagination
Tables are used to display lists of data (like clients or documents).

### Features:
1. **Sorting:** Click on the table headers (like "Name" or "Date") to sort the list.
2. **Select All:** Use the checkbox at the top to select multiple items at once.
3. **Pagination:** If there are many items, use the page numbers at the bottom to navigate. You can also change how many items are shown per page.

---

## 🛠️ Rich Text Editor
Used whenever the user needs to write notes or descriptions with formatting.

### How to use:
- **Bold/Italic:** Standard formatting buttons.
- **Lists:** Bullet points or numbered lists.
- **Links:** Highlight text and click the link icon to add a URL.

---

## 📁 File Upload (Dropzone)
A dedicated area where you can drag and drop files to upload them.

### Features:
- **Visual Feedback:** Changes color when a file is dragged over it.
- **Validation:** Only allows specific file types (like PDF, JPG, DOCX).
- **Size Limit:** Prevents uploading files that are too large.

---

## 🧩 Breadcrumbs
Located at the top of the page, showing the user where they are in the app.

**Example:** `Settings > Services > Products`
Clicking on any part of the path will navigate the user back to that section.

---

## 💡 Best Practices for Adding Components
1. **Don't reinvent the wheel:** Check if a component already exists in `@/components/ui` or `@/components/common` before building a new one.
2. **Use Descriptive Titles:** When using modals, make the title very clear (e.g., "Confirm Deletion" instead of just "Warning").
3. **Handle Loading States:** If an action takes time, show a loading indicator or disable the button to prevent multiple clicks.
