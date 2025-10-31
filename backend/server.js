const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');

const app = express();
app.use(cors());
app.use(express.json());
const port = 3000;
const db = new Database('task_tracker.db');

const createTableSQL = `
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    priority TEXT CHECK(priority IN ('Low', 'Medium', 'High')) NOT NULL DEFAULT 'Medium',
    due_date TEXT NOT NULL,
    status TEXT CHECK(status IN ('Open', 'In Progress', 'Done')) NOT NULL DEFAULT 'Open',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`;
db.exec(createTableSQL);
console.log("Connected to database and 'tasks' table is ready.");


// GET Request:
app.get('/tasks', (req, res) => {
  try {
    const { status, priority, sortBy } = req.query;

    let params = [];
    let whereClauses = [];
    
    let sql = "SELECT * FROM tasks";

    if (status) {
      whereClauses.push("status = ?");
      params.push(status);
    }
    if (priority) {
      whereClauses.push("priority = ?");
      params.push(priority);
    }

    if (whereClauses.length > 0) {
      sql += " WHERE " + whereClauses.join(" AND ");
    }

    if (sortBy === 'due_date') {
      sql += " ORDER BY CASE WHEN due_date = 'No Date' THEN 1 ELSE 0 END, due_date ASC";
    } else {
      sql += " ORDER BY created_at DESC";
    }
    
    const tasks = db.prepare(sql).all(params);
    res.json(tasks);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Something went wrong' });
  }
});

// POST Request
app.post('/tasks', (req, res) => {
  try {
    const { title } = req.body;

    if (!title || title.trim() === '') {
      return res.status(400).json({ error: "Missing required field: title" });
    }

    const taskData = {
      title: title,
      description: "", 
      priority: "Medium",
      due_date: "No Date"
    };
    
    const insertSql = `
      INSERT INTO tasks (title, description, priority, due_date) 
      VALUES (?, ?, ?, ?) 
      RETURNING *
    `;
    
    const newTask = db.prepare(insertSql).get(
      taskData.title,
      taskData.description,
      taskData.priority,
      taskData.due_date
    );

    if (newTask) {
      res.status(201).json(newTask); 
    } else {
      throw new Error('Failed to create and retrieve new task');
    }

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'something went wrong' });
  }
});

// DELETE Request
app.delete('/tasks/:id', (req, res) => {
  try {
    const { id } = req.params; 

    const sql = "DELETE FROM tasks WHERE id = ?";
    const info = db.prepare(sql).run(id);

    if (info.changes > 0) {
      res.status(200).json({ message: 'Task deleted successfully', id: id });
    } else {
      res.status(404).json({ error: 'Task not found' });
    }

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'something went wrong' });
  }
});

// PATCH (/tasks/:id)
app.patch('/tasks/:id', (req, res) => {
  try {
    const { id } = req.params; 
    
    const fieldsToUpdate = req.body; 
    
    const setClause = Object.keys(fieldsToUpdate)
      .map(key => `${key} = ?`) 
      .join(', '); 
    if (setClause.length === 0) {
      return res.status(400).json({ error: "No fields to update provided" });
    }

    const values = Object.values(fieldsToUpdate);
    
    values.push(id);

    const sql = `
      UPDATE tasks 
      SET ${setClause} 
      WHERE id = ? 
      RETURNING *
    `;
    
    const updatedTask = db.prepare(sql).get(...values); 

    if (updatedTask) {
      res.status(200).json(updatedTask); 
    } else {
      res.status(404).json({ error: 'Task not found' });
    }

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'something went wrong' });
  }
});

function generateInsightString(stats) {
  const { totalOpen, dueSoonCount, priorityCounts } = stats;

  let insight = `You have **${totalOpen}** open tasks. `;

  if (dueSoonCount > 0) {
    insight += `**${dueSoonCount}** of them are due in the next 7 days. `;
  }

  const highPriority = priorityCounts['High'] || 0;
  const mediumPriority = priorityCounts['Medium'] || 0;
  const lowPriority = priorityCounts['Low'] || 0;

  let dominantPriority = null;
  if (highPriority > (mediumPriority + lowPriority)) {
    dominantPriority = 'High';
  } else if (mediumPriority > (highPriority + lowPriority)) {
    dominantPriority = 'Medium';
  }

  if (dominantPriority) {
    insight += `The backlog is dominated by **${dominantPriority}** priority items.`;
  } else {
    insight += `Priorities are fairly balanced.`;
  }
  
  return insight;
}

// GET (/insights)
app.get('/insights', (req, res) => {
  try {
    const openTasksQuery = db.prepare("SELECT COUNT(*) as count FROM tasks WHERE status = 'Open'");
    const totalOpen = openTasksQuery.get().count;

    const dueSoonQuery = db.prepare(`
      SELECT COUNT(*) as count 
      FROM tasks 
      WHERE status != 'Done' 
      AND due_date BETWEEN date('now') AND date('now', '+7 days')
    `);
    const dueSoonCount = dueSoonQuery.get().count;

    const priorityQuery = db.prepare(`
      SELECT priority, COUNT(*) as count 
      FROM tasks 
      WHERE status = 'Open' 
      GROUP BY priority
    `);
    const priorityResults = priorityQuery.all();
    
    const priorityCounts = priorityResults.reduce((acc, row) => {
      acc[row.priority] = row.count;
      return acc;
    }, {});

    const stats = {
      totalOpen,
      dueSoonCount,
      priorityCounts 
    };
    
    const summary = generateInsightString(stats);

    res.json({
      stats: stats,
      summary: summary
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'something went wrong' });
  }
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
  console.log("Ready to receive API requests:");
  console.log(" - GET /tasks (Read all tasks)");
  console.log(" - POST /tasks (Create a new task)");
});