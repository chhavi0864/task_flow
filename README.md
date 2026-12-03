# task_flow

A compact MERN task manager application.

## Architecture

- Frontend: React + Vite, Tailwind CSS for styling.
- Backend: Node.js + Express, MongoDB with Mongoose.
- Authentication: JWT-based auth, role-based access (admin/user).
- File uploads handled with Multer; reports exported using ExcelJS.

## File structure (important folders)

```
frontend/    # React app (src, components, pages, utils)
backend/     # Express API (controllers, routes, models, config)
README.md
```

## Quick setup

1. Install dependencies:

```bash
cd backend && npm install
cd ../frontend && npm install
```

2. Create a `.env` in `backend/` with your `MONGO_URI` and `JWT_SECRET`.

3. Run services:

```bash
# backend
cd backend
npm run dev

# frontend
cd ../frontend
npm run dev
```

That's it — README simplified to focus on architecture and file layout.

---

## Enhancements (Smart Deadline Monitoring & Actionable Dashboard)

The following enhancements were added on top of the existing architecture without changing the MongoDB schema or adding external dependencies:

### 1. Smart Deadline Monitoring
- Implemented a reusable backend helper (`backend/utils/deadlineHelper.js`) that classifies every task dynamically from its existing `dueDate` and `status` using UTC timestamp comparisons:
  - **Completed:** Task `status` is `"Completed"`.
  - **No Deadline:** `dueDate` is missing or invalid.
  - **Overdue:** `dueDate` has already passed.
  - **Critical:** `dueDate` is within the next 48 hours.
  - **Due Soon:** `dueDate` is within the next 5 days.
  - **On Track:** `dueDate` is more than 5 days away.
- Kept automatic deadline urgency (`deadlineStatus`) separate from manual task `priority` (`Low`, `Medium`, `High`) and computed it on read without storing redundant fields in MongoDB.

### 2. Actionable Admin & Member Dashboards
- Aggregated deadline metrics (`overdueTasks`, `criticalTasks`, `dueSoonTasks`, `upcomingTasks`, `onTrackTasks`, `noDeadlineTasks`) across **all** accessible tasks for the authenticated user (all tasks for Admin; assigned tasks only for Member).
- Added a **"Tasks Requiring Attention"** section (`frontend/src/components/TasksAttentionSection.jsx`) on both Admin and Member dashboards, sorted by nearest deadline.
- Added deadline urgency badges and countdown hints on individual `TaskCard`s (`frontend/src/components/Cards/TaskCard.jsx`) and the `Recent Tasks` table (`frontend/src/components/TaskListTable.jsx`), alongside a navy, white, slate, and teal UI polish.
- Enforced role-based authorization on `GET /api/tasks/dashboard-data`, `PUT /api/tasks/:id`, and `GET /api/tasks/:id` so members can only view tasks assigned to them.
