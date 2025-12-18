# utils.js - Utility Functions Module

This file provides reusable helper functions used throughout the application.

---

## File Location

```
/home/jefino9488/WebstormProjects/hcl/utils.js
```

## Why This File Exists

The `utils.js` module centralizes common functionality that would otherwise be duplicated across multiple files:

- DOM manipulation helpers
- Promise-based utilities
- Formatting functions

This follows the **DRY (Don't Repeat Yourself)** principle.

---

## Module Structure

```javascript
var Utils = {
    // All functions defined here
};

window.Utils = Utils;
```

**Why `var` instead of `const`?**
We use `var` for broader browser compatibility. Modern browsers support `const`, but `var` works everywhere.

**Why `window.Utils`?**
This exposes the module globally so other files can access it via `Utils.functionName()`.

---

## Function: delay(ms)

**Location:** Lines 2-6

```javascript
delay: function(ms) {
    return new Promise(function(resolve) {
        setTimeout(resolve, ms);
    });
}
```

### What It Does

Creates a Promise that resolves after a specified number of milliseconds.

### Why It Exists

JavaScript's `setTimeout` uses callbacks. This function converts it to a Promise so we can use it with `.then()` or `await`.

### When To Use

- Waiting before retrying a failed operation
- Creating artificial delays for testing
- Debouncing or throttling operations

### How It Works

1. Creates a new Promise
2. Inside the Promise, calls `setTimeout`
3. When timeout completes, calls `resolve()` to fulfill the Promise
4. Never calls `reject()` - this Promise can only succeed

### Example Usage

```javascript
Utils.delay(2000).then(function() {
    console.log('2 seconds passed');
});

async function example() {
    await Utils.delay(1000);
    console.log('1 second passed');
}
```

---

## Function: debounce(func, wait)

**Location:** Lines 8-18

```javascript
debounce: function(func, wait) {
    let timeout;
    return function executedFunction() {
        const context = this;
        const args = arguments;
        const later = function() {
            timeout = null;
            func.apply(context, args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}
```

### What It Does

Limits how often a function can be called. The function only executes after the user stops triggering it for `wait` milliseconds.

### Why It Exists

Prevents excessive function calls. Without debouncing, a search input would make an API call for every keystroke.

### When To Use

- Search inputs (wait until user stops typing)
- Window resize handlers
- Scroll event handlers
- Auto-save functionality

### How It Works

1. Returns a new function that wraps the original
2. Each call clears any pending timeout
3. Sets a new timeout to execute the function later
4. Only the last call within the wait period actually executes

### Example Usage

```javascript
var searchInput = document.getElementById('search');
var debouncedSearch = Utils.debounce(function(query) {
    API.get('/search', { q: query });
}, 300);

searchInput.addEventListener('keyup', function(e) {
    debouncedSearch(e.target.value);
});
```

---

## Function: formatDate(date)

**Location:** Lines 20-28

```javascript
formatDate: function(date) {
    const options = { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    return new Date(date).toLocaleDateString('en-US', options);
}
```

### What It Does

Converts a date to a human-readable string like "Dec 18, 2024, 10:30 AM".

### Why It Exists

Raw dates like `2024-12-18T10:30:00.000Z` are not user-friendly. This provides consistent formatting.

### When To Use

- Displaying task creation dates
- Showing last update times
- Any user-facing date display

### How It Works

1. Creates a new `Date` object from the input
2. Uses `toLocaleDateString()` with formatting options
3. Returns the formatted string

---

## Function: generateId()

**Location:** Lines 30-32

```javascript
generateId: function() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}
```

### What It Does

Generates a unique string ID like `lxyz123abc456`.

### Why It Exists

When creating new items locally (before the server assigns a real ID), we need temporary unique identifiers.

### When To Use

- Creating local items before API save
- Generating keys for list rendering
- Temporary identifiers

### How It Works

1. `Date.now()` gives current timestamp in milliseconds
2. `.toString(36)` converts to base-36 (uses 0-9 and a-z)
3. Appends random base-36 string for uniqueness
4. Result is compact and unique

---

## Function: createElement(tag, attributes, children)

**Location:** Lines 34-62

```javascript
createElement: function(tag, attributes, children) {
    const element = document.createElement(tag);
    
    if (attributes) {
        Object.keys(attributes).forEach(function(key) {
            if (key === 'className') {
                element.className = attributes[key];
            } else if (key === 'dataset') {
                Object.keys(attributes[key]).forEach(function(dataKey) {
                    element.dataset[dataKey] = attributes[key][dataKey];
                });
            } else if (key.startsWith('on')) {
                const eventName = key.substring(2).toLowerCase();
                element.addEventListener(eventName, attributes[key]);
            } else {
                element.setAttribute(key, attributes[key]);
            }
        });
    }
    
    if (children) {
        if (typeof children === 'string') {
            element.textContent = children;
        } else if (Array.isArray(children)) {
            children.forEach(function(child) {
                if (typeof child === 'string') {
                    element.appendChild(document.createTextNode(child));
                } else if (child instanceof Element) {
                    element.appendChild(child);
                }
            });
        } else if (children instanceof Element) {
            element.appendChild(children);
        }
    }
    
    return element;
}
```

### What It Does

Creates DOM elements with attributes and children in one function call.

### Why It Exists

Creating elements with vanilla JS is verbose:

```javascript
var div = document.createElement('div');
div.className = 'card';
div.addEventListener('click', handler);
var text = document.createTextNode('Hello');
div.appendChild(text);
```

This helper simplifies it to:

```javascript
Utils.createElement('div', { className: 'card', onclick: handler }, 'Hello');
```

### When To Use

- Rendering lists of items
- Creating dynamic UI elements
- Building complex DOM structures

### How It Works

1. Creates the element with `document.createElement`
2. Loops through attributes:
   - `className` → sets `element.className`
   - `dataset` → sets data attributes
   - `on*` → adds event listeners
   - Others → sets as HTML attributes
3. Handles children:
   - String → sets text content
   - Array → appends each child
   - Element → appends directly

### Example Usage

```javascript
var card = Utils.createElement('div', { className: 'card' }, [
    Utils.createElement('h3', null, 'Title'),
    Utils.createElement('p', null, 'Description'),
    Utils.createElement('button', {
        className: 'btn',
        onclick: function() { alert('Clicked!'); }
    }, 'Click Me')
]);
document.body.appendChild(card);
```

---

## Function: showLoading(container)

**Location:** Lines 64-69

```javascript
showLoading: function(container) {
    const loading = Utils.createElement('div', { className: 'loading' }, 
        Utils.createElement('div', { className: 'spinner' })
    );
    container.innerHTML = '';
    container.appendChild(loading);
}
```

### What It Does

Shows a loading spinner inside a container element.

### When To Use

- Before fetching data from API
- During async operations
- While waiting for results

### How It's Used in app.js

```javascript
function loadInitialData() {
    Utils.showLoading(elements.userList);
    Utils.showLoading(elements.taskList);
    
    Promise.all([Users.fetchAll(), Tasks.fetchAll()])
        .then(function(results) {
            renderUsers();
            renderTasks();
        });
}
```

---

## Function: showEmptyState(container, icon, message)

**Location:** Lines 71-77

```javascript
showEmptyState: function(container, icon, message) {
    const emptyState = Utils.createElement('div', { className: 'empty-state' }, [
        Utils.createElement('div', { className: 'empty-state-icon' }, icon),
        Utils.createElement('p', null, message)
    ]);
    container.innerHTML = '';
    container.appendChild(emptyState);
}
```

### What It Does

Shows a "no data" message with an icon when a list is empty.

### When To Use

- Empty user list
- No matching search results
- No tasks in a filter

### How It's Used in app.js

```javascript
function renderUsers() {
    if (state.users.length === 0) {
        Utils.showEmptyState(elements.userList, '👤', 'No users yet. Add one!');
        return;
    }
    // ...render users
}
```

---

## Function: getInitials(name)

**Location:** Lines 79-84

```javascript
getInitials: function(name) {
    return name
        .split(' ')
        .map(function(word) { return word[0]; })
        .join('')
        .toUpperCase()
        .substring(0, 2);
}
```

### What It Does

Extracts initials from a name: "John Doe" → "JD"

### Why It Exists

Used for user avatars when no profile picture is available.

### How It Works

1. Splits name into words
2. Takes first character of each word
3. Joins them together
4. Converts to uppercase
5. Limits to 2 characters

---

## Function: retry(fn, retries, delay)

**Location:** Lines 86-102

```javascript
retry: function(fn, retries, delay) {
    retries = retries || 3;
    delay = delay || 1000;
    
    return new Promise(function(resolve, reject) {
        function attempt(remainingRetries) {
            fn()
                .then(resolve)
                .catch(function(error) {
                    if (remainingRetries > 0) {
                        Utils.delay(delay).then(function() {
                            attempt(remainingRetries - 1);
                        });
                    } else {
                        reject(error);
                    }
                });
        }
        attempt(retries);
    });
}
```

### What It Does

Retries a Promise-returning function if it fails.

### Why It Exists

Network requests can fail temporarily. Retrying with a delay often succeeds on the second or third attempt.

### When To Use

- Unreliable network connections
- Rate-limited APIs
- Temporary server errors

### How It Works

1. Creates a new Promise that wraps the operation
2. Calls the function and tracks remaining retries
3. If successful, resolves immediately
4. If failed and retries remain, waits then tries again
5. If all retries exhausted, rejects with the error

### Example Usage

```javascript
Utils.retry(function() {
    return API.get('/unstable-endpoint');
}, 3, 2000)
.then(function(data) {
    console.log('Success after retry');
})
.catch(function(error) {
    console.log('Failed after 3 attempts');
});
```

---

## Function: promiseTimeout(promise, ms)

**Location:** Lines 104-111

```javascript
promiseTimeout: function(promise, ms) {
    const timeout = new Promise(function(_, reject) {
        setTimeout(function() {
            reject(new Error('Operation timed out'));
        }, ms);
    });
    return Promise.race([promise, timeout]);
}
```

### What It Does

Adds a timeout to any Promise. If the Promise doesn't resolve within the time limit, it rejects with a timeout error.

### Why It Exists

Some operations might hang indefinitely. This ensures they either complete or fail within a reasonable time.

### When To Use

- API calls that might hang
- Operations with user-facing feedback
- Any async operation needing a time limit

### How It Works

1. Creates a "timeout" Promise that rejects after `ms` milliseconds
2. Uses `Promise.race()` to race the original Promise against the timeout
3. Whichever settles first wins
4. If timeout wins, the Promise rejects

### Example Usage

```javascript
Utils.promiseTimeout(API.get('/slow-endpoint'), 5000)
    .then(function(data) {
        console.log('Got data in time');
    })
    .catch(function(error) {
        console.log(error.message);
    });
```

---

## Summary

| Function | Purpose | Returns |
|----------|---------|---------|
| `delay(ms)` | Wait for time | Promise |
| `debounce(fn, wait)` | Limit call frequency | Function |
| `formatDate(date)` | Format date string | String |
| `generateId()` | Create unique ID | String |
| `createElement(...)` | Build DOM element | Element |
| `showLoading(container)` | Show spinner | void |
| `showEmptyState(...)` | Show empty message | void |
| `getInitials(name)` | Get name initials | String |
| `retry(fn, retries, delay)` | Retry on failure | Promise |
| `promiseTimeout(promise, ms)` | Add timeout | Promise |
