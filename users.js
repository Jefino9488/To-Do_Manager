var Users = (function () {
    var localUsers = [];
    var nextLocalId = 1000;

    function fetchAllUsers() {
        return API.get('/users')
            .then(function (apiUsers) {
                var combinedUsers = apiUsers.slice(0, 5).concat(localUsers);
                return combinedUsers;
            })
            .catch(function (error) {
                console.error('Error fetching users:', error);
                throw error;
            });
    }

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

    function fetchUserById(userId) {
        var localUser = localUsers.find(function (u) { return u.id === userId; });
        if (localUser) {
            return Promise.resolve(localUser);
        }
        return API.get('/users/' + userId);
    }

    async function fetchUserByIdAsync(userId) {
        var localUser = localUsers.find(function (u) { return u.id === userId; });
        if (localUser) {
            return localUser;
        }
        return await API.getAsync('/users/' + userId);
    }

    function createUser(userData) {
        return new Promise(function (resolve, reject) {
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
                .then(function (response) {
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
                .catch(function (error) {
                    reject(error);
                });
        });
    }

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

    function updateUser(userId, userData) {
        var localIndex = localUsers.findIndex(function (u) { return u.id === userId; });

        if (localIndex !== -1) {
            return new Promise(function (resolve) {
                localUsers[localIndex] = Object.assign({}, localUsers[localIndex], userData);
                resolve(localUsers[localIndex]);
            });
        }

        return API.put('/users/' + userId, userData);
    }

    async function updateUserAsync(userId, userData) {
        var localIndex = localUsers.findIndex(function (u) { return u.id === userId; });

        if (localIndex !== -1) {
            localUsers[localIndex] = Object.assign({}, localUsers[localIndex], userData);
            return localUsers[localIndex];
        }

        return await API.putAsync('/users/' + userId, userData);
    }

    function deleteUser(userId) {
        var localIndex = localUsers.findIndex(function (u) { return u.id === userId; });

        if (localIndex !== -1) {
            return new Promise(function (resolve) {
                localUsers.splice(localIndex, 1);
                resolve({ success: true, id: userId });
            });
        }

        return API.delete('/users/' + userId)
            .then(function () {
                return { success: true, id: userId };
            });
    }

    async function deleteUserAsync(userId) {
        var localIndex = localUsers.findIndex(function (u) { return u.id === userId; });

        if (localIndex !== -1) {
            localUsers.splice(localIndex, 1);
            return { success: true, id: userId };
        }

        await API.deleteAsync('/users/' + userId);
        return { success: true, id: userId };
    }

    function searchUsers(query) {
        return fetchAllUsers()
            .then(function (users) {
                var lowerQuery = query.toLowerCase();
                return users.filter(function (user) {
                    return user.name.toLowerCase().includes(lowerQuery) ||
                        user.email.toLowerCase().includes(lowerQuery);
                });
            });
    }

    function getLocalUsers() {
        return localUsers.slice();
    }

    function clearLocalUsers() {
        localUsers = [];
        nextLocalId = 1000;
    }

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
})();

window.Users = Users;
