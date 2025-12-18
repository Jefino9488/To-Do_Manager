# tasks.js - Task Management Module

This file handles all task-related CRUD operations (Create, Read, Update, Delete).

---

## File Location

```
/home/jefino9488/WebstormProjects/hcl/tasks.js
```

## Why This File Exists

Separates task logic from the main application:

- Dedicated module for task operations
- Maintains local task storage for demo
- Includes utility functions like filtering and statistics

---

## Module Structure

```javascript
var Tasks = (function() {
    var localTasks = [];      // Stores tasks created locally
    var nextLocalId = 1000;   // ID counter for local tasks
    
    // Functions...
    
    return {
        // Public API
    };
})();

window.Tasks = Tasks;
```

---

## fetchAllTasks() - List All Tasks

**Location:** Lines 5-15

```javascript
function fetchAllTasks(limit) {
    limit = limit || 20;
    return API.get('/todos', { _limit: limit })
        .then(function(apiTasks) {
            var combinedTasks = apiTasks.concat(localTasks);
            return combinedTasks;
        })
        .catch(function(error) {
            console.error('Error fetching tasks:', error);
            throw error;
        });
}
```

### What It Does

Fetches tasks from API and combines with locally created tasks.

### Parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `limit` | Number | 20 | Maximum tasks to fetch from API |

### Default Parameter Pattern

```javascript
limit = limit || 20;
```

If `limit` is undefined, null, 0, or falsy, use 20.

### Query Parameters

```javascript
API.get('/todos', { _limit: limit })
```

Sends request: `GET /todos?_limit=20`

JSONPlaceholder supports `_limit` to restrict results.

---

## fetchTasksByUser() - Get User's Tasks

**Location:** Lines 27-35

```javascript
function fetchTasksByUser(userId) {
    return API.get('/todos', { userId: userId })
        .then(function(apiTasks) {
            var userLocalTasks = localTasks.filter(function(t) { 
                return t.userId === userId; 
            });
            return apiTasks.concat(userLocalTasks);
        });
}
```

### What It Does

Gets all tasks assigned to a specific user.

### How It Works

1. API call with `userId` filter: `GET /todos?userId=1`
2. Filter local tasks for same userId
3. Combine both arrays

### Why Filter Local Tasks Separately?

Local tasks aren't on the server, so we must filter them in JavaScript.

---

## createTask() - Create New Task (Promise)

**Location:** Lines 57-82

```javascript
function createTask(taskData) {
    return new Promise(function(resolve, reject) {
        if (!taskData.title || !taskData.title.trim()) {
            reject(new Error('Task title is required'));
            return;
        }

        if (!taskData.userId) {
            reject(new Error('User assignment is required'));
            return;
        }

        API.post('/todos', taskData)
            .then(function(response) {
                var newTask = {
                    id: nextLocalId++,
                    title: taskData.title.trim(),
                    completed: taskData.completed || false,
                    userId: parseInt(taskData.userId),
                    createdAt: new Date().toISOString()
                };
                localTasks.unshift(newTask);
                resolve(newTask);
            })
            .catch(function(error) {
                reject(error);
            });
    });
}
```

### Step-by-Step Breakdown

**1. Validate title:**

```javascript
if (!taskData.title || !taskData.title.trim()) {
    reject(new Error('Task title is required'));
    return;
}
```

- Check if title exists
- `trim()` removes whitespace - empty strings after trim are falsy

**2. Validate user assignment:**

```javascript
if (!taskData.userId) {
    reject(new Error('User assignment is required'));
    return;
}
```

Every task must be assigned to a user.

**3. Create task object:**

```javascript
var newTask = {
    id: nextLocalId++,
    title: taskData.title.trim(),
    completed: taskData.completed || false,
    userId: parseInt(taskData.userId),
    createdAt: new Date().toISOString()
};
```

| Field | Value | Explanation |
|-------|-------|-------------|
| `id` | `nextLocalId++` | Unique ID, increments after use |
| `title` | Trimmed input | Clean title without extra spaces |
| `completed` | `false` | Default to incomplete |
| `userId` | Parsed integer | Ensure it's a number, not string |
| `createdAt` | ISO timestamp | When task was created |

**4. Add to local storage:**

```javascript
localTasks.unshift(newTask);
```

`unshift()` adds to beginning of array (newest first).

---

## toggleComplete() - Toggle Task Status

**Location:** Lines 120-133

```javascript
function toggleComplete(taskId, currentStatus) {
    var localIndex = localTasks.findIndex(function(t) { return t.id === taskId; });
    
    if (localIndex !== -1) {
        return new Promise(function(resolve) {
            localTasks[localIndex].completed = !currentStatus;
            resolve(localTasks[localIndex]);
        });
    }

    return API.patch('/todos/' + taskId, { completed: !currentStatus });
}
```

### What It Does

Toggles a task between completed and incomplete.

### Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `taskId` | Number | ID of task to toggle |
| `currentStatus` | Boolean | Current completion status |

### Why Pass currentStatus?

We need to know the current state to toggle it:

```javascript
{ completed: !currentStatus }
//           ^__ Flip the boolean
```

### PATCH vs PUT

```javascript
API.patch('/todos/1', { completed: true });
```

PATCH updates only specified fields. The task's `title` and `userId` remain unchanged.

---

## deleteTask() - Delete Task

**Location:** Lines 145-159

```javascript
function deleteTask(taskId) {
    var localIndex = localTasks.findIndex(function(t) { return t.id === taskId; });
    
    if (localIndex !== -1) {
        return new Promise(function(resolve) {
            localTasks.splice(localIndex, 1);
            resolve({ success: true, id: taskId });
        });
    }

    return API.delete('/todos/' + taskId)
        .then(function() {
            return { success: true, id: taskId };
        });
}
```

### Pattern: Local First, Then API

```
1. Check if task exists locally
   ├─ YES → Delete from local array, resolve
   └─ NO  → Make API DELETE request
```

This pattern appears in `fetchById`, `update`, `toggleComplete`, and `delete`.

---

## getStats() - Calculate Statistics

**Location:** Lines 171-181

```javascript
function getStats(tasks) {
    var total = tasks.length;
    var completed = tasks.filter(function(t) { return t.completed; }).length;
    var pending = total - completed;
    return {
        total: total,
        completed: completed,
        pending: pending,
        completionRate: total > 0 ? Math.round((completed / total) * 100) : 0
    };
}
```

### What It Does

Calculates task statistics from an array of tasks.

### Return Value

```javascript
{
    total: 25,           // Total number of tasks
    completed: 10,       // Tasks with completed: true
    pending: 15,         // Tasks with completed: false
    completionRate: 40   // Percentage complete (rounded)
}
```

### Completion Rate Calculation

```javascript
completionRate: total > 0 ? Math.round((completed / total) * 100) : 0
```

| Expression | Purpose |
|------------|---------|
| `total > 0` | Prevent division by zero |
| `completed / total` | Decimal ratio (0.4) |
| `* 100` | Convert to percentage (40) |
| `Math.round()` | Remove decimals (40, not 40.5) |

### Usage in app.js

```javascript
function updateDashboard() {
    var stats = Tasks.getStats(state.tasks);
    elements.totalTasks.textContent = stats.total;
    elements.completedTasks.textContent = stats.completed;
    elements.pendingTasks.textContent = stats.pending;
}
```

---

## filterTasks() - Filter by Status

**Location:** Lines 183-192

```javascript
function filterTasks(tasks, filter) {
    switch (filter) {
        case 'completed':
            return tasks.filter(function(t) { return t.completed; });
        case 'pending':
            return tasks.filter(function(t) { return !t.completed; });
        default:
            return tasks;
    }
}
```

### What It Does

Filters tasks based on completion status.

### Parameters

| Parameter | Type | Values |
|-----------|------|--------|
| `filter` | String | `'all'`, `'completed'`, `'pending'` |

### Usage in app.js

```javascript
function renderTasks() {
    var filteredTasks = Tasks.filter(state.tasks, state.currentFilter);
    // Render filteredTasks...
}
```

---

## searchTasks() - Search by Title

**Location:** Lines 194-199

```javascript
function searchTasks(tasks, query) {
    var lowerQuery = query.toLowerCase();
    return tasks.filter(function(task) {
        return task.title.toLowerCase().includes(lowerQuery);
    });
}
```

### What It Does

Filters tasks where title contains the search query.

### Case-Insensitive Search

```javascript
var lowerQuery = query.toLowerCase();
task.title.toLowerCase().includes(lowerQuery)
```

Both query and title are lowercased for comparison.

### Example

```javascript
Tasks.search(allTasks, 'learn');
// Returns tasks with 'Learn', 'LEARN', 'learning' in title
```

---

## Public API Summary

```javascript
return {
    fetchAll: fetchAllTasks,
    fetchAllAsync: fetchAllTasksAsync,
    fetchByUser: fetchTasksByUser,
    fetchByUserAsync: fetchTasksByUserAsync,
    fetchById: fetchTaskById,
    fetchByIdAsync: fetchTaskByIdAsync,
    create: createTask,
    createAsync: createTaskAsync,
    update: updateTask,
    updateAsync: updateTaskAsync,
    toggleComplete: toggleComplete,
    toggleCompleteAsync: toggleCompleteAsync,
    delete: deleteTask,
    deleteAsync: deleteTaskAsync,
    getStats: getStats,
    filter: filterTasks,
    search: searchTasks,
    getLocal: getLocalTasks,
    clearLocal: clearLocalTasks
};
```

| Method | Operation | Description |
|--------|-----------|-------------|
| `Tasks.fetchAll(limit)` | GET | List tasks with optional limit |
| `Tasks.fetchByUser(userId)` | GET | List user's tasks |
| `Tasks.create(data)` | POST | Create new task |
| `Tasks.toggleComplete(id, status)` | PATCH | Toggle completion |
| `Tasks.delete(id)` | DELETE | Remove task |
| `Tasks.getStats(tasks)` | - | Calculate statistics |
| `Tasks.filter(tasks, filter)` | - | Filter by status |
| `Tasks.search(tasks, query)` | - | Search by title |
