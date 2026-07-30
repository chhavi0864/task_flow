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
