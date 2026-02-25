# Project Structure & Map

This document explains where different parts of the Interlace CRM application reside. Understanding this "map" will help you find where to make changes or where to add new features.

## 📂 The Main Folders

### 🏗️ `app/` (Backend)
This is the "brain" of the application. It handles the database, security, and business logic.
- **Models:** Definitions of the data (e.g., Client, Product, User).
- **Controllers:** The logic that connects the data to the screens.

### 🎨 `resources/js/` (Frontend)
This is where the user interface is built.
- **`components/`**: Reusable building blocks (buttons, inputs, etc.).
- **`pages/`**: The actual screens of the app (e.g., Client List, Dashboard).
- **`layouts/`**: The common frame of the app (Sidebar, Topbar).
- **`contexts/`**: Global states (like the "Notification" or "Confirmation" systems).

### 💅 `resources/css/` (Styling)
Where the colors, fonts, and layout rules are defined.

### 🗄️ `database/`
Where we define the structure of the database tables and prep-fill "seed" data for testing.

---

## 🗺️ Finding Your Way Around

- **If you want to change how a button looks:** Go to `resources/js/components/ui/button.tsx`.
- **If you want to edit the Client List screen:** Look in `resources/js/pages/clients/index.tsx`.
- **If you want to add a new navigation menu item:** Check `resources/js/components/nav-config.ts`.
- **If you want to change the app colors:** Most styling is done via Tailwind classes directly in the components, but global settings are in `resources/css/app.css`.

---

## 🚀 How Changes Flow
1. **Request:** A user performs an action (like clicking a button).
2. **Frontend:** The component in `resources/js/` catches the click.
3. **Backend:** A request is sent to a Controller in `app/`.
4. **Database:** The controller updates the database.
5. **Feedback:** The controller sends a response back, and the Frontend shows a success message!
