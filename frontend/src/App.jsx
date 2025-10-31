import React, { useState, useEffect } from 'react';

function App() {
  const [tasks, setTasks] = useState([]);
  const [inputValue, setInputValue] = useState('');
  
  const [editingTaskId, setEditingTaskId] = useState(null); 
  const [editText, setEditText] = useState('');
  const [editPriority, setEditPriority] = useState('Medium');
  const [editDescription, setEditDescription] = useState('');
  const [editDueDate, setEditDueDate] = useState('');
  const [editStatus, setEditStatus] = useState('Open');

  const [filterStatus, setFilterStatus] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [sortBy, setSortBy] = useState('created_at');

  const [insights, setInsights] = useState({ stats: null, summary: "Loading insights..." });

  const fetchInsights = async () => {
    try {
      const response = await fetch('http://localhost:3000/insights');
      const data = await response.json();
      setInsights(data);
    } catch (error) {
      console.error('Error fetching insights:', error);
      setInsights({ stats: null, summary: "Could not load insights." });
    }
  };

  useEffect(() => {
    // 1.Re-fetch insights after the local state is updated to avoid a race condition.
    const fetchTasks = async () => {
      try {
        const params = new URLSearchParams();
        if (filterStatus) params.append('status', filterStatus);
        if (filterPriority) params.append('priority', filterPriority);
        if (sortBy) params.append('sortBy', sortBy);
        
        const queryString = params.toString();
        const response = await fetch(`http://localhost:3000/tasks?${queryString}`);
        const data = await response.json();
        setTasks(data);
      } catch (error) {
        console.error('Error fetching tasks:', error);
      }
    };

    fetchTasks();
    fetchInsights(); 
  }, [filterStatus, filterPriority, sortBy]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (inputValue.trim() === '') return;
    try {
      const response = await fetch('http://localhost:3000/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          title: inputValue,
          description: "",
          due_date: "No Date"
        }),
      });
      const newTask = await response.json();
      setTasks([newTask, ...tasks]);
      setInputValue('');
      fetchInsights(); 
    } catch (error) {
      console.error('Error adding task:', error);
    }
  };

  const handleDelete = async (idToDelete) => {
    try {
      await fetch(`http://localhost:3000/tasks/${idToDelete}`, {
        method: 'DELETE',
      });
      setTasks(tasks.filter(task => task.id !== idToDelete)); 
      fetchInsights(); 
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  
  const handleEdit = (task) => {
    const formattedDate = (task.due_date && task.due_date !== "No Date") 
      ? new Date(task.due_date).toISOString().split('T')[0] 
      : "";
    setEditingTaskId(task.id);
    setEditText(task.title);
    setEditPriority(task.priority);
    setEditDescription(task.description || '');
    setEditDueDate(formattedDate);
    setEditStatus(task.status);
  };
  
  const handleCancelEdit = () => {
    setEditingTaskId(null);
    setEditText('');
    setEditPriority('Medium');
    setEditDescription('');
    setEditDueDate('');
    setEditStatus('Open');
  };

  const handleUpdate = async (idToUpdate) => {
    try {
      const response = await fetch(`http://localhost:3000/tasks/${idToUpdate}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          title: editText,
          priority: editPriority,
          description: editDescription,
          due_date: editDueDate || "No Date",
          status: editStatus
        }),
      });
      
      const updatedTask = await response.json();
      setTasks(tasks.map(task => 
        task.id === idToUpdate ? updatedTask : task
      )); 

      handleCancelEdit();
      fetchInsights();
    } catch (error)
    {
      console.error('Error updating task:', error);
    }
  };
  
  const PriorityBadge = ({ priority }) => {
    return (
      <span className={`priority-badge priority-${priority.toLowerCase()}`}>
        {priority}
      </span>
    );
  };

  return (
    <div>
      <h1>My Task Tracker</h1>

      <div className="insights-panel">
        <h3>🚀 Smart Insights</h3>
        <p>{insights.summary}</p>
      </div>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Add a new task"
          value={inputValue}
          onChange={(e) => setInputValue(e.g.target.value)}
        />
        <button type="submit">Add Task</button>
      </form>

      <div className="filter-controls">
        <label>
          Filter by Status:
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="">All</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Done">Done</option>
          </select>
        </label>
        
        <label>
          Filter by Priority:
          <select value={filterPriority} onChange={(e) => setFilterPriority(e.g.target.value)}>
            <option value="">All</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </label>
        
        <label>
          Sort by:
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="created_at">Date Created</option>
            <option value="due_date">Due Date</option>
          </select>
        </label>
      </div>

      <ul>
        {tasks.map((task) => (
          <li key={task.id} className={task.status === 'Done' ? 'task-done' : ''}>
            
            {editingTaskId === task.id ? (
              <div className="edit-view">
                <div className="edit-fields">
                  <input 
                    type="text" 
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    className="edit-title"
                  />
                  <select 
                    value={editPriority} 
                    onChange={(e) => setEditPriority(e.target.value)}
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                  
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                  >
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Done">Done</option>
                  </select>

                  <input
                    type="date"
                    value={editDueDate}
                    onChange={(e) => setEditDueDate(e.target.value)}
                  />
                  <textarea
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    placeholder="Add a description..."
                  ></textarea>
                </div>
                <div className="edit-actions">
                  <button onClick={() => handleUpdate(task.id)}>Save</button>
                  <button onClick={handleCancelEdit}>Cancel</button>
                </div>
              </div>
            ) : (
              <div className="task-view">
                <div className="task-info">
                  <div className="task-info-header">
                    <PriorityBadge priority={task.priority} />
                    <span>{task.title}</span>
                  </div>
                  <div className="task-status">
                    Status: {task.status}
                  </div>
                  {task.due_date && task.due_date !== "No Date" && (
                    <div className="task-due-date">
                      Due: {new Date(task.due_date).toLocaleDateString()}
                    </div>
                  )}
                  {task.description && (
                    <p className="task-description">{task.description}</p>
                  )}
                </div>
                <div className="task-actions">
                  <button onClick={() => handleEdit(task)}>Edit</button>
                  <button 
                    onClick={() => handleDelete(task.id)} 
                    className="btn-delete"
                  >
                    Delete
                  </button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;