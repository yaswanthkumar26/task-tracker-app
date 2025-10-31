# Design Notes & Rationale

### 1. Database Schema (SQLite)

* **Technology:** I chose `better-sqlite3` as recommended in the reference document. It's perfect for a 24-hour assessment as it requires no external database setup and creates a single, portable `task_tracker.db` file.
* **Schema:** The schema matches the assignment's example. All key fields (`title`, `description`, `priority`, `status`, `due_date`) are `TEXT`.
* **Constraints:** `priority` and `status` fields use `CHECK` constraints to ensure data integrity at the database level.
* **Due Date:** I store `due_date` as a `TEXT` field. The app sends either a "YYYY-MM-DD" string or the default "No Date" string. This simplifies handling in both the frontend and backend.

### 2. Backend API Design (Node.js / Express)

* **Smart `PATCH /tasks/:id` Endpoint:** Instead of creating multiple endpoints like `PATCH /tasks/:id/status` and `PATCH /tasks/:id/priority`, I built a single, scalable `PATCH /tasks/:id` endpoint. It dynamically builds the `UPDATE` SQL query based on the keys present in the request body (`req.body`). This is a much cleaner and more professional approach.
* **Dynamic `GET /tasks` Endpoint:** This endpoint reads `req.query` parameters (`status`, `priority`, `sortBy`) to dynamically build the `WHERE` and `ORDER BY` clauses of the SQL query. This keeps the API clean and powerful.

### 3. Insights Logic (`GET /insights`)

* **No LLM:** The "AI-like" summary is 100% rule-based logic, as requested.
* **Queries:** The endpoint runs three separate, fast aggregation queries:
    1.  `COUNT(*) WHERE status = 'Open'`
    2.  `COUNT(*) WHERE due_date BETWEEN 'now' AND 'now + 7 days'`
    3.  `COUNT(*) ... GROUP BY priority` (on open tasks)
* **Summary String:** A simple JavaScript function (`generateInsightString`) takes these numbers and builds the human-readable summary that is sent to the frontend.

### 4. Frontend State Management (React)

* **`useEffect` for Data Fetching:** The app uses one primary `useEffect` hook to fetch tasks. This hook has `[filterStatus, filterPriority, sortBy]` in its dependency array, so it automatically re-fetches the task list whenever a filter or sort option is changed.
* **Real-time Insights:** To ensure the "Smart Insights" panel is always up-to-date, I made the `fetchInsights()` function reusable. It's called not only on the initial page load, but also inside the `.then()` block of `handleSubmit`, `handleUpdate`, and `handleDelete`. This makes the insights feel "live" without complex state management.