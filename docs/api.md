# api.js - Axios HTTP Client Module

This file wraps Axios to provide a consistent API for making HTTP requests to the JSONPlaceholder REST API.

---

## File Location

```
/home/jefino9488/WebstormProjects/hcl/api.js
```

## Why This File Exists

Instead of calling Axios directly throughout the application, we centralize all HTTP logic here:

- Single place to configure base URL, headers, timeout
- Interceptors for logging and error handling
- Provides both Promise (`.then()`) and async/await versions of each method
- Easier to mock for testing

---

## Module Structure

```javascript
var API = (function() {
    // Private configuration and methods
    
    return {
        // Public methods exposed here
    };
})();

window.API = API;
```

**Why IIFE (Immediately Invoked Function Expression)?**
The `(function() { ... })()` pattern creates a private scope. Variables inside are not accessible from outside, preventing global namespace pollution.

---

## Configuration: Axios Instance

**Location:** Lines 2-9

```javascript
var BASE_URL = 'https://jsonplaceholder.typicode.com';

var axiosInstance = axios.create({
    baseURL: BASE_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json'
    }
});
```

### What It Does

Creates a configured Axios instance with default settings.

### Why Create an Instance?

Using `axios.create()` instead of the global `axios` object:

- Isolates configuration
- Allows multiple instances for different APIs
- Makes testing easier

### Configuration Options Explained

| Option | Value | Purpose |
|--------|-------|---------|
| `baseURL` | `'https://jsonplaceholder.typicode.com'` | Prepended to all request URLs. We can call `/users` instead of the full URL |
| `timeout` | `10000` | Request fails if no response within 10 seconds |
| `headers` | `{ 'Content-Type': 'application/json' }` | Tells server we're sending JSON data |

---

## Request Interceptor

**Location:** Lines 11-19

```javascript
axiosInstance.interceptors.request.use(
    function(config) {
        console.log('[API Request]', config.method.toUpperCase(), config.url);
        return config;
    },
    function(error) {
        console.error('[API Request Error]', error);
        return Promise.reject(error);
    }
);
```

### What It Does

Runs code **before** every request is sent.

### Why It Exists

- Logging: See every outgoing request in console
- Could add authentication headers here
- Could modify request data

### How It Works

1. First function runs on successful request setup
2. Logs method and URL to console
3. **Must return `config`** or request won't proceed
4. Second function handles errors setting up the request

### Console Output Example

```
[API Request] GET /users
[API Request] POST /todos
```

---

## Response Interceptor

**Location:** Lines 21-35

```javascript
axiosInstance.interceptors.response.use(
    function(response) {
        console.log('[API Response]', response.status, response.config.url);
        return response;
    },
    function(error) {
        console.error('[API Response Error]', error.message);
        var customError = {
            message: error.response ? error.response.data.message : error.message,
            status: error.response ? error.response.status : null,
            data: error.response ? error.response.data : null
        };
        return Promise.reject(customError);
    }
);
```

### What It Does

Runs code **after** every response is received.

### Why It Exists

- Logging: See every response status
- Standardizes error format across the app
- Could refresh auth tokens on 401 errors

### How The Error Handler Works

```javascript
function(error) {
    // error.response exists if server responded (4xx, 5xx errors)
    // error.response is undefined if network error (no response)
    
    var customError = {
        message: error.response ? error.response.data.message : error.message,
        status: error.response ? error.response.status : null,
        data: error.response ? error.response.data : null
    };
    return Promise.reject(customError);
}
```

| Scenario | `error.response` | `customError.message` |
|----------|------------------|------------------------|
| 404 Not Found | Has response | Server's error message |
| 500 Server Error | Has response | Server's error message |
| Network offline | undefined | "Network Error" |
| Timeout | undefined | "timeout of 10000ms exceeded" |

---

## GET Method (Promise Style)

**Location:** Lines 37-42

```javascript
function get(endpoint, params) {
    return axiosInstance.get(endpoint, { params: params })
        .then(function(response) {
            return response.data;
        });
}
```

### What It Does

Makes a GET request and returns the response data.

### Parameters

| Parameter | Type | Example | Description |
|-----------|------|---------|-------------|
| `endpoint` | String | `'/users'` | API path (baseURL prepended automatically) |
| `params` | Object | `{ userId: 1 }` | Query string parameters |

### How Query Parameters Work

```javascript
API.get('/todos', { userId: 1, _limit: 10 });
// Results in: GET /todos?userId=1&_limit=10
```

### Return Value

Returns a Promise that resolves to `response.data` (the actual data, not the full response object).

### Why Return `response.data`?

The full Axios response object includes:

```javascript
{
    data: { ... },      // The actual response body
    status: 200,
    statusText: 'OK',
    headers: { ... },
    config: { ... }
}
```

We usually only need `data`, so this method extracts it.

---

## GET Method (Async/Await Style)

**Location:** Lines 70-78

```javascript
async function getAsync(endpoint, params) {
    try {
        var response = await axiosInstance.get(endpoint, { params: params });
        return response.data;
    } catch (error) {
        throw error;
    }
}
```

### Why Two Versions?

This demonstrates both approaches:

- `get()` - Uses Promise `.then()` chain
- `getAsync()` - Uses async/await with try/catch

Both do the same thing, but async/await reads more like synchronous code.

### Comparison

**Promise Style:**

```javascript
API.get('/users')
    .then(function(users) {
        console.log(users);
    })
    .catch(function(error) {
        console.error(error);
    });
```

**Async/Await Style:**

```javascript
async function loadUsers() {
    try {
        var users = await API.getAsync('/users');
        console.log(users);
    } catch (error) {
        console.error(error);
    }
}
```

---

## POST Method

**Location:** Lines 44-49 (Promise), Lines 80-88 (Async)

```javascript
function post(endpoint, data) {
    return axiosInstance.post(endpoint, data)
        .then(function(response) {
            return response.data;
        });
}

async function postAsync(endpoint, data) {
    try {
        var response = await axiosInstance.post(endpoint, data);
        return response.data;
    } catch (error) {
        throw error;
    }
}
```

### What It Does

Makes a POST request to create a new resource.

### Parameters

| Parameter | Type | Example |
|-----------|------|---------|
| `endpoint` | String | `'/todos'` |
| `data` | Object | `{ title: 'New Task', userId: 1 }` |

### Usage in users.js

```javascript
API.post('/users', userData)
    .then(function(response) {
        console.log('User created with ID:', response.id);
    });
```

---

## PUT Method

**Location:** Lines 51-56 (Promise), Lines 90-98 (Async)

```javascript
function put(endpoint, data) {
    return axiosInstance.put(endpoint, data)
        .then(function(response) {
            return response.data;
        });
}
```

### What It Does

Makes a PUT request to **replace** an entire resource.

### When To Use

When you want to completely overwrite a resource. All fields must be provided; missing fields may be removed.

### PUT vs PATCH

| Method | Behavior |
|--------|----------|
| PUT | Replace entire resource |
| PATCH | Update only specified fields |

---

## PATCH Method

**Location:** Lines 58-63 (Promise), Lines 100-108 (Async)

```javascript
function patch(endpoint, data) {
    return axiosInstance.patch(endpoint, data)
        .then(function(response) {
            return response.data;
        });
}
```

### What It Does

Makes a PATCH request to **partially update** a resource.

### When To Use

When updating only specific fields. Other fields remain unchanged.

### Usage in tasks.js

```javascript
API.patch('/todos/1', { completed: true });
// Only updates 'completed', leaves 'title' and 'userId' unchanged
```

---

## DELETE Method

**Location:** Lines 65-70 (Promise), Lines 110-118 (Async)

```javascript
function del(endpoint) {
    return axiosInstance.delete(endpoint)
        .then(function(response) {
            return response.data;
        });
}
```

### Why Named `del` Not `delete`?

`delete` is a reserved keyword in JavaScript. We can't use it as a function name.

### Usage

```javascript
API.delete('/users/1')
    .then(function() {
        console.log('User deleted');
    });
```

---

## Batch Requests

**Location:** Lines 120-122

```javascript
function batchRequests(requests) {
    return Promise.all(requests);
}
```

### What It Does

Executes multiple requests **in parallel** and waits for all to complete.

### Why It Exists

More efficient than sequential requests when operations are independent.

### How It Works

`Promise.all()` takes an array of Promises and returns a single Promise that:

- Resolves when **all** input Promises resolve (returns array of results)
- Rejects when **any** input Promise rejects (fails fast)

### Usage in app.js

```javascript
API.batchRequests([
    API.get('/users'),
    API.get('/todos')
])
.then(function(results) {
    var users = results[0];
    var todos = results[1];
});
```

### Parallel vs Sequential Performance

**Parallel (500ms each, 500ms total):**

```
GET /users  ──────────┐
GET /todos  ──────────┼──► All complete
GET /posts  ──────────┘
```

**Sequential (500ms each, 1500ms total):**

```
GET /users  ────────►
                      GET /todos  ────────►
                                           GET /posts  ────────►
```

---

## Sequential Requests

**Location:** Lines 124-132

```javascript
function sequentialRequests(requestFunctions) {
    return requestFunctions.reduce(function(promiseChain, currentFunction) {
        return promiseChain.then(function(results) {
            return currentFunction().then(function(result) {
                results.push(result);
                return results;
            });
        });
    }, Promise.resolve([]));
}
```

### What It Does

Executes requests **one after another**, waiting for each to complete before starting the next.

### Why It Exists

Sometimes requests must be sequential:

- Rate-limited APIs
- Dependent requests (need result of first to make second)
- Ordered operations

### How It Works

Uses `reduce()` to build a chain of Promises:

1. Start with `Promise.resolve([])` (empty array)
2. For each function, chain a `.then()` that:
   - Calls the function
   - Waits for result
   - Pushes to results array
   - Passes results to next iteration

### Usage Example

```javascript
API.sequentialRequests([
    function() { return API.get('/users/1'); },
    function() { return API.get('/users/2'); },
    function() { return API.get('/users/3'); }
])
.then(function(results) {
    console.log('All users loaded in order:', results);
});
```

---

## Public API Summary

```javascript
return {
    get: get,
    post: post,
    put: put,
    patch: patch,
    delete: del,
    getAsync: getAsync,
    postAsync: postAsync,
    putAsync: putAsync,
    patchAsync: patchAsync,
    deleteAsync: deleteAsync,
    batchRequests: batchRequests,
    sequentialRequests: sequentialRequests,
    instance: axiosInstance
};
```

| Method | HTTP Verb | Style |
|--------|-----------|-------|
| `API.get()` | GET | Promise |
| `API.getAsync()` | GET | async/await |
| `API.post()` | POST | Promise |
| `API.postAsync()` | POST | async/await |
| `API.put()` | PUT | Promise |
| `API.putAsync()` | PUT | async/await |
| `API.patch()` | PATCH | Promise |
| `API.patchAsync()` | PATCH | async/await |
| `API.delete()` | DELETE | Promise |
| `API.deleteAsync()` | DELETE | async/await |
| `API.batchRequests()` | - | Parallel requests |
| `API.sequentialRequests()` | - | Sequential requests |
