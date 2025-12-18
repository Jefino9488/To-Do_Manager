# To-Do Manager

A learning-focused To-Do Manager built with HTML, JavaScript, and Axios for API calls.

## Quick Start

```bash
# Option 1: Open directly
open index.html

# Option 2: Local server
npx -y serve .
```

## Features

- **User Management**: Create, list, delete users
- **Task Management**: Create, list, complete, delete tasks
- **Task Assignment**: Assign tasks to users
- **Dashboard**: View totals (users, tasks, completed, pending)

## Project Structure

```
├── index.html      # UI structure
├── styles.css      # Styling
├── utils.js        # Helper functions
├── api.js          # Axios HTTP wrapper
├── users.js        # User CRUD operations
├── tasks.js        # Task CRUD operations
├── app.js          # Main controller
└── docs/           # Learning documentation
    ├── utils.md
    ├── api.md
    ├── users.md
    ├── tasks.md
    └── app.md
```

## API Used

[JSONPlaceholder](https://jsonplaceholder.typicode.com) - Free REST API for testing.

## Documentation

The `/docs` directory contains detailed explanations of each code file:

| File | Documentation |
|------|---------------|
| `utils.js` | [docs/utils.md](docs/utils.md) |
| `api.js` | [docs/api.md](docs/api.md) |
| `users.js` | [docs/users.md](docs/users.md) |
| `tasks.js` | [docs/tasks.md](docs/tasks.md) |
| `app.js` | [docs/app.md](docs/app.md) |

## Learning Topics

- **Promises**: `.then()`, `.catch()`, `Promise.all()`
- **Async/Await**: Modern async syntax with `try/catch`
- **Axios**: HTTP client for API requests
- **CRUD**: Create, Read, Update, Delete operations
- **Module Pattern**: Encapsulation and code organization
