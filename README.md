# Task Tracker with Smart Insights

This is a full-stack task management application built for the THworks assignment.

## Features

* **Full CRUD:** Create, Read, Update (all fields), and Delete tasks.
* **Smart Backend:** A single `PATCH` endpoint handles all updates (`title`, `status`, `priority`, etc.).
* **Filtering & Sorting:** The backend `GET /tasks` endpoint supports filtering by `status` and `priority`, and sorting by `due_date`.
* **Live Insights:** A "Smart Insights" panel provides a real-time summary of the user's workload, which updates after any change.

---

## 🚀 How to Run

You will need two terminals open to run both the backend and frontend servers.

### 1. Backend (Node.js)

1.  Navigate to the backend directory:
    ```bash
    cd backend
    ```
2.  Install the dependencies:
    ```bash
    npm install
    ```
3.  Start the server:
    ```bash
    node server.js
    ```
    * The server will be running on `http://localhost:3000`.
    * This will also create the `task_tracker.db` file in the `backend` folder.

### 2. Frontend (React)

1.  In a **new** terminal, navigate to the frontend directory:
    ```bash
    cd frontend
    ```
2.  Install the dependencies:
    ```bash
    npm install
    ```
3.  Start the development server:
    ```bash
    npm run dev
    ```
    * The application will be running on `http://localhost:5173` (or the next available port).