# Aura - Static SaaS Project Management System (Frontend-only)

Aura is a modern, responsive, premium-grade Single Page Application (SPA) designed to manage project sprints, visualize key metrics, and schedule deadlines. This version runs completely client-side in any modern web browser, using the browser's **`localStorage` API** for persistent data storage. No backend installation, node package downloads, or terminal command executions are required.

---

## 🎯 Project Objectives

1.  **Workplace Optimization**: Streamline project task delegation, deadlines tracking, and progress visualization.
2.  **Visual Analytics**: Synthesize workload ratios, task sprint states, and completion velocities using Chart.js canvases.
3.  **Portability**: Deliver a high-end SaaS product package that runs offline or online directly by double-clicking a file.
4.  **Local Persistence**: Maintain data integrity across browser reloads using JSON stringifications stored in browser memories.

---

## 📂 Project Structure

```
project-management-system/
├── index.html        # Main SPA interface skeleton
├── css/
│   └── styles.css    # Custom CSS3 theme layout
├── js/
│   ├── api.js        # Client-side localStorage database layer (seeds data)
│   ├── charts.js     # Chart.js initialization logic
│   └── app.js        # Core routing coordinator, drag-drop board, exports, and modals
├── images/
│   └── default-avatar.svg
└── README.md         # Project manual
```

---

## ⚙️ How to Open and Run the Project

Since this project has no backend server or Node.js dependencies, opening it is extremely simple:

1.  Navigate to the project folder (`Project_Management`).
2.  **Double-click `index.html`** to open it directly in your web browser (Chrome, Edge, Firefox, or Safari).
3.  *Alternative*: Right-click `index.html` and choose **"Open with Live Server"** if using VS Code.

---

## 🔒 Pre-Authenticated Identity

Upon load, the application automatically logs you in as the Administrator:
*   **Active Identity**: `Sujal Verma` (Initials: `SV`)
*   **Workspace Privilege**: Administrator (Access to settings, directory, create projects, edit/delete tasks, and export files).

---

## 💾 Seed Workspaces Data

On your first visit, the app seeds `localStorage` with two projects:

1.  **Weather Forecast**: A project reflecting OpenWeather API integration and weather forecasting variables, marked as **Completed (100% Progress)**.
2.  **Data Visualization**: A project tracking Chart.js setups, columns sorting, and CSV exports, marked as **In Progress (60% Progress)**.

---

## 📊 Analytics Features (Chart.js)
The dashboard displays 6 charts generated dynamically from your task lists. Moving tasks across columns (e.g. from *Review* to *Completed*) updates these charts immediately in real-time:
-   **Line Chart**: Completed projects progress.
-   **Pie Chart**: Task distributions by Status.
-   **Bar Chart**: Project distributions by Status.
-   **Doughnut Chart**: Task priorities (Low, Medium, High, Critical).
-   **Horizontal Bar Chart**: User productivity workload.
-   **Area Chart**: Weekly completed tasks speed.

---

## 🎓 Viva Questions & Answers (College Prep)

#### Q1. How does the application store data without a database server?
**A**: We use the HTML5 Web Storage API, specifically **`localStorage`**. Data is stored as key-value pairs where values are serialized JSON strings. When the app loads, `js/api.js` checks if the keys exist; if not, it seeds them with mock data. Any additions, updates, or deletions are instantly stringified and saved back to `localStorage`, keeping them persistent across reloads.

#### Q2. Why do we return Promises in the mock `js/api.js` file if it is running locally?
**A**: By returning `Promise` objects and using `async/await` syntaxes inside `js/app.js`, we emulate network requests. This ensures that the application code remains fully modular. If we decide to migrate this frontend to a Node.js, Express, or MongoDB backend in the future, we only have to change `js/api.js` fetch urls, leaving the rest of the application code untouched.

#### Q3. Explain how the drag-and-drop Kanban board works.
**A**: We use the native HTML5 Drag and Drop API. Task card elements have the `draggable="true"` attribute. When dragging starts, we store the task's ID in the data transfer block. The columns have event listeners for `dragover` and `drop`. When dropped, we read the column's target status, fetch the local task list, update the status field, recalculate project progress, save it to `localStorage`, and trigger a view redraw.

#### Q4. How does the CSV and JSON export function work?
**A**: When the export buttons are clicked, JavaScript compiles the active task array into a comma-separated string (for CSV) or standard formatted text (for JSON). It then instantiates a browser `Blob` object, creates a temporary virtual URL, links it to an anchor (`<a>`) tag with a `download` attribute, programmatically clicks the link to prompt the browser file download, and cleans up the memory reference.
