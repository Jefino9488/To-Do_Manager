# users.js - User Management Module

This file handles all user-related CRUD operations (Create, Read, Update, Delete).

---

## File Location

```
/home/jefino9488/WebstormProjects/hcl/users.js
```

## Why This File Exists

Separates user logic from the main application:

- Single responsibility: only handles user operations
- Reusable: can be imported in other projects
- Testable: can mock `API` module for unit tests
- Maintains local user storage for demo purposes

---

## Module Structure

```javascript
var Users = (function() {
    var localUsers = [];      // Private: stores users created locally
    var nextLocalId = 1000;   // Private: ID counter for local users
    
    // Private functions...
    
    return {
        // Public API
    };
})();

window.Users = Users;
```

---

## Private Variables

**Location:** Lines 2-3

```javascript
var localUsers = [];
var nextLocalId = 1000;
```

### Why Local Storage?

JSONPlaceholder is a fake API - it simulates creating users but doesn't actually persist them. To make the app usable:

1. We POST to the API (simulates network call)
2. Store the user locally
3. Combine API users with local users when fetching

### Why Start at 1000?

API users have IDs 1-10. Starting at 1000 prevents ID conflicts between API users and local users.

---

## fetchAllUsers() - List All Users

**Location:** Lines 5-14

```javascript
function fetchAllUsers() {
    return API.get('/users')
        .then(function(apiUsers) {
            var combinedUsers = apiUsers.slice(0, 5).concat(localUsers);
            return combinedUsers;
        })
        .catch(function(error) {
            console.error('Error fetching users:', error);
            throw error;
        });
}
```

### What It Does

Fetches users from the API and combines with locally created users.

### Step-by-Step Breakdown

```javascript
return API.get('/users')
```

Makes GET request to `/users` endpoint. Returns a Promise.

```javascript
.then(function(apiUsers) {
    var combinedUsers = apiUsers.slice(0, 5).concat(localUsers);
    return combinedUsers;
})
```

1. `apiUsers` is array of 10 users from JSONPlaceholder
2. `slice(0, 5)` takes first 5 users (keeps UI manageable)
3. `concat(localUsers)` adds our locally created users
4. Returns combined array

```javascript
.catch(function(error) {
    console.error('Error fetching users:', error);
    throw error;
})
```

If API call fails:

1. Logs error to console
2. Re-throws so caller can handle it

### Usage in app.js

```javascript
Users.fetchAll()
    .then(function(users) {
        state.users = users;
        renderUsers();
    });
```

---

## fetchAllUsersAsync() - Async/Await Version

**Location:** Lines 16-25

```javascript
async function fetchAllUsersAsync() {
    try {
        var apiUsers = await API.getAsync('/users');
        var combinedUsers = apiUsers.slice(0, 5).concat(localUsers);
        return combinedUsers;
    } catch (error) {
        console.error('Error fetching users:', error);
        throw error;
    }
}
```

### Comparison with Promise Version

**Promise:**

```javascript
API.get('/users')
    .then(function(users) { ... })
    .catch(function(error) { ... });
```

**Async/Await:**

```javascript
try {
    var users = await API.getAsync('/users');
} catch (error) { ... }
```

Same functionality, different syntax. Async/await reads more like synchronous code.

---

## fetchUserById() - Get Single User

**Location:** Lines 27-33

```javascript
function fetchUserById(userId) {
    var localUser = localUsers.find(function(u) { return u.id === userId; });
    if (localUser) {
        return Promise.resolve(localUser);
    }
    return API.get('/users/' + userId);
}
```

### What It Does

Gets a user by ID, checking local cache first.

### Why Check Local First?

1. Faster - no network call needed
2. Works for locally created users (not in API)
3. Reduces API calls

### How It Works

```javascript
var localUser = localUsers.find(function(u) { return u.id === userId; });
```

Searches `localUsers` array for matching ID. Returns `undefined` if not found.

```javascript
if (localUser) {
    return Promise.resolve(localUser);
}
```

If found locally, immediately return a resolved Promise with the user. No API call needed.

```javascript
return API.get('/users/' + userId);
```

If not found locally, fetch from API. Example: `/users/3`

### Why Return Promise.resolve()?

This function must always return a Promise (for consistent API). `Promise.resolve(value)` creates a Promise that immediately resolves with the given value.

```javascript
Promise.resolve('hello')
    .then(function(value) {
        console.log(value); // 'hello'
    });
```

---

## createUser() - Create New User (Promise)

**Location:** Lines 41-68

```javascript
function createUser(userData) {
    return new Promise(function(resolve, reject) {
        if (!userData.name || !userData.email) {
            reject(new Error('Name and email are required'));
            return;
        }

        var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(userData.email)) {
            reject(new Error('Invalid email format'));
            return;
        }

        API.post('/users', userData)
            .then(function(response) {
                var newUser = {
                    id: nextLocalId++,
                    name: userData.name,
                    email: userData.email,
                    username: userData.name.toLowerCase().replace(/\s+/g, ''),
                    phone: userData.phone || '',
                    website: userData.website || '',
                    company: { name: userData.company || '' }
                };
                localUsers.push(newUser);
                resolve(newUser);
            })
            .catch(function(error) {
                reject(error);
            });
    });
}
```

### What It Does

Validates input, makes API call, stores user locally.

### Step-by-Step Breakdown

**1. Create Promise wrapper:**

```javascript
return new Promise(function(resolve, reject) {
```

We create our own Promise to control when it resolves/rejects.

**2. Validate required fields:**

```javascript
if (!userData.name || !userData.email) {
    reject(new Error('Name and email are required'));
    return;
}
```

- Check if name or email is missing/empty
- If invalid, reject immediately with error message
- `return` prevents further execution

**3. Validate email format:**

```javascript
var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
if (!emailRegex.test(userData.email)) {
    reject(new Error('Invalid email format'));
    return;
}
```

- Regex checks for basic email pattern
- `[^\s@]+` = one or more characters that aren't whitespace or @
- Pattern: `something@something.something`

**4. Make API call:**

```javascript
API.post('/users', userData)
```

POST to `/users` endpoint. JSONPlaceholder simulates creation.

**5. Create local user:**

```javascript
var newUser = {
    id: nextLocalId++,           // 1000, 1001, 1002...
    name: userData.name,
    email: userData.email,
    username: userData.name.toLowerCase().replace(/\s+/g, ''),
    // ...
};
localUsers.push(newUser);
resolve(newUser);
```

- Create user object with local ID
- Store in `localUsers` array
- Resolve Promise with new user

### Why Not Use API Response ID?

JSONPlaceholder always returns `id: 11` for new users. Using our own IDs:

- Ensures uniqueness
- Works with local storage
- Prevents duplicate ID conflicts

---

## createUserAsync() - Async/Await Version

**Location:** Lines 70-93

```javascript
async function createUserAsync(userData) {
    if (!userData.name || !userData.email) {
        throw new Error('Name and email are required');
    }

    var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(userData.email)) {
        throw new Error('Invalid email format');
    }

    try {
        await API.postAsync('/users', userData);
        var newUser = {
            id: nextLocalId++,
            name: userData.name,
            email: userData.email,
            username: userData.name.toLowerCase().replace(/\s+/g, ''),
            phone: userData.phone || '',
            website: userData.website || '',
            company: { name: userData.company || '' }
        };
        localUsers.push(newUser);
        return newUser;
    } catch (error) {
        throw error;
    }
}
```

### Key Differences from Promise Version

| Promise | Async/Await |
|---------|-------------|
| `reject(new Error(...))` | `throw new Error(...)` |
| `resolve(value)` | `return value` |
| `.then()/.catch()` | `try/catch` |

### Why `throw` Works

In an async function, `throw` rejects the returned Promise:

```javascript
async function example() {
    throw new Error('Failed');
}

example().catch(function(error) {
    console.log(error.message); // 'Failed'
});
```

---

## updateUser() - Update Existing User

**Location:** Lines 95-107

```javascript
function updateUser(userId, userData) {
    var localIndex = localUsers.findIndex(function(u) { return u.id === userId; });
    
    if (localIndex !== -1) {
        return new Promise(function(resolve) {
            localUsers[localIndex] = Object.assign({}, localUsers[localIndex], userData);
            resolve(localUsers[localIndex]);
        });
    }

    return API.put('/users/' + userId, userData);
}
```

### What It Does

Updates a user, checking if it's a local user first.

### How Object.assign Works

```javascript
Object.assign({}, localUsers[localIndex], userData)
```

1. `{}` - Start with empty object
2. `localUsers[localIndex]` - Copy existing user properties
3. `userData` - Overwrite with new data

**Example:**

```javascript
existing = { id: 1, name: 'John', email: 'john@old.com' }
userData = { email: 'john@new.com' }
result = { id: 1, name: 'John', email: 'john@new.com' }
```

### Why findIndex, Not find?

- `find()` returns the element
- `findIndex()` returns the index (position in array)

We need the index to update `localUsers[localIndex]`.

---

## deleteUser() - Delete User

**Location:** Lines 119-133

```javascript
function deleteUser(userId) {
    var localIndex = localUsers.findIndex(function(u) { return u.id === userId; });
    
    if (localIndex !== -1) {
        return new Promise(function(resolve) {
            localUsers.splice(localIndex, 1);
            resolve({ success: true, id: userId });
        });
    }

    return API.delete('/users/' + userId)
        .then(function() {
            return { success: true, id: userId };
        });
}
```

### What It Does

Deletes a user from local storage or makes API delete request.

### How splice Works

```javascript
localUsers.splice(localIndex, 1);
```

- `localIndex` - Start position
- `1` - Number of items to remove

**Example:**

```javascript
var arr = ['a', 'b', 'c'];
arr.splice(1, 1);  // Removes 'b'
console.log(arr);  // ['a', 'c']
```

### Why Return { success: true, id }?

Consistent return value for both local and API deletions. Caller can verify:

```javascript
Users.delete(userId)
    .then(function(result) {
        if (result.success) {
            console.log('Deleted user:', result.id);
        }
    });
```

---

## searchUsers() - Search Users

**Location:** Lines 147-155

```javascript
function searchUsers(query) {
    return fetchAllUsers()
        .then(function(users) {
            var lowerQuery = query.toLowerCase();
            return users.filter(function(user) {
                return user.name.toLowerCase().includes(lowerQuery) ||
                       user.email.toLowerCase().includes(lowerQuery);
            });
        });
}
```

### What It Does

Filters users by name or email.

### How It Works

1. Fetch all users
2. Convert query to lowercase (case-insensitive search)
3. Filter users where name OR email contains the query

### Why fetchAllUsers() First?

We need the complete list to search. This also ensures local users are included.

---

## Helper Functions

**Location:** Lines 157-164

```javascript
function getLocalUsers() {
    return localUsers.slice();
}

function clearLocalUsers() {
    localUsers = [];
    nextLocalId = 1000;
}
```

### getLocalUsers()

Returns a copy of local users. `slice()` creates a copy so external code can't modify the internal array.

### clearLocalUsers()

Resets local storage. Useful for testing or logout functionality.

---

## Public API Summary

```javascript
return {
    fetchAll: fetchAllUsers,
    fetchAllAsync: fetchAllUsersAsync,
    fetchById: fetchUserById,
    fetchByIdAsync: fetchUserByIdAsync,
    create: createUser,
    createAsync: createUserAsync,
    update: updateUser,
    updateAsync: updateUserAsync,
    delete: deleteUser,
    deleteAsync: deleteUserAsync,
    search: searchUsers,
    getLocal: getLocalUsers,
    clearLocal: clearLocalUsers
};
```

| Method | Operation | Style |
|--------|-----------|-------|
| `Users.fetchAll()` | GET all users | Promise |
| `Users.fetchAllAsync()` | GET all users | async/await |
| `Users.fetchById(id)` | GET single user | Promise |
| `Users.create(data)` | POST new user | Promise |
| `Users.createAsync(data)` | POST new user | async/await |
| `Users.update(id, data)` | PUT update user | Promise |
| `Users.delete(id)` | DELETE user | Promise |
| `Users.search(query)` | Filter users | Promise |
| `Users.getLocal()` | Get local users | Sync |
| `Users.clearLocal()` | Reset local storage | Sync |
