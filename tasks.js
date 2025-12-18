var Tasks = (function () {
    var localTasks = [];
    var nextLocalId = 1000;

    function fetchAllTasks(limit) {
        limit = limit || 20;
        return API.get('/todos', { _limit: limit })
            .then(function (apiTasks) {
                var combinedTasks = apiTasks.concat(localTasks);
                return combinedTasks;
            })
            .catch(function (error) {
                console.error('Error fetching tasks:', error);
                throw error;
            });
    }

    async function fetchAllTasksAsync(limit) {
        limit = limit || 20;
        try {
            var apiTasks = await API.getAsync('/todos', { _limit: limit });
            var combinedTasks = apiTasks.concat(localTasks);
            return combinedTasks;
        } catch (error) {
            console.error('Error fetching tasks:', error);
            throw error;
        }
    }

    function fetchTasksByUser(userId) {
        return API.get('/todos', { userId: userId })
            .then(function (apiTasks) {
                var userLocalTasks = localTasks.filter(function (t) {
                    return t.userId === userId;
                });
                return apiTasks.concat(userLocalTasks);
            });
    }

    async function fetchTasksByUserAsync(userId) {
        var apiTasks = await API.getAsync('/todos', { userId: userId });
        var userLocalTasks = localTasks.filter(function (t) {
            return t.userId === userId;
        });
        return apiTasks.concat(userLocalTasks);
    }

    function fetchTaskById(taskId) {
        var localTask = localTasks.find(function (t) { return t.id === taskId; });
        if (localTask) {
            return Promise.resolve(localTask);
        }
        return API.get('/todos/' + taskId);
    }

    async function fetchTaskByIdAsync(taskId) {
        var localTask = localTasks.find(function (t) { return t.id === taskId; });
        if (localTask) {
            return localTask;
        }
        return await API.getAsync('/todos/' + taskId);
    }

    function createTask(taskData) {
        return new Promise(function (resolve, reject) {
            if (!taskData.title || !taskData.title.trim()) {
                reject(new Error('Task title is required'));
                return;
            }

            if (!taskData.userId) {
                reject(new Error('User assignment is required'));
                return;
            }

            API.post('/todos', taskData)
                .then(function (response) {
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
                .catch(function (error) {
                    reject(error);
                });
        });
    }

    async function createTaskAsync(taskData) {
        if (!taskData.title || !taskData.title.trim()) {
            throw new Error('Task title is required');
        }

        if (!taskData.userId) {
            throw new Error('User assignment is required');
        }

        try {
            await API.postAsync('/todos', taskData);
            var newTask = {
                id: nextLocalId++,
                title: taskData.title.trim(),
                completed: taskData.completed || false,
                userId: parseInt(taskData.userId),
                createdAt: new Date().toISOString()
            };
            localTasks.unshift(newTask);
            return newTask;
        } catch (error) {
            throw error;
        }
    }

    function updateTask(taskId, taskData) {
        var localIndex = localTasks.findIndex(function (t) { return t.id === taskId; });

        if (localIndex !== -1) {
            return new Promise(function (resolve) {
                localTasks[localIndex] = Object.assign({}, localTasks[localIndex], taskData);
                resolve(localTasks[localIndex]);
            });
        }

        return API.put('/todos/' + taskId, taskData);
    }

    async function updateTaskAsync(taskId, taskData) {
        var localIndex = localTasks.findIndex(function (t) { return t.id === taskId; });

        if (localIndex !== -1) {
            localTasks[localIndex] = Object.assign({}, localTasks[localIndex], taskData);
            return localTasks[localIndex];
        }

        return await API.putAsync('/todos/' + taskId, taskData);
    }

    function toggleComplete(taskId, currentStatus) {
        var localIndex = localTasks.findIndex(function (t) { return t.id === taskId; });

        if (localIndex !== -1) {
            return new Promise(function (resolve) {
                localTasks[localIndex].completed = !currentStatus;
                resolve(localTasks[localIndex]);
            });
        }

        return API.patch('/todos/' + taskId, { completed: !currentStatus });
    }

    async function toggleCompleteAsync(taskId, currentStatus) {
        var localIndex = localTasks.findIndex(function (t) { return t.id === taskId; });

        if (localIndex !== -1) {
            localTasks[localIndex].completed = !currentStatus;
            return localTasks[localIndex];
        }

        return await API.patchAsync('/todos/' + taskId, { completed: !currentStatus });
    }

    function deleteTask(taskId) {
        var localIndex = localTasks.findIndex(function (t) { return t.id === taskId; });

        if (localIndex !== -1) {
            return new Promise(function (resolve) {
                localTasks.splice(localIndex, 1);
                resolve({ success: true, id: taskId });
            });
        }

        return API.delete('/todos/' + taskId)
            .then(function () {
                return { success: true, id: taskId };
            });
    }

    async function deleteTaskAsync(taskId) {
        var localIndex = localTasks.findIndex(function (t) { return t.id === taskId; });

        if (localIndex !== -1) {
            localTasks.splice(localIndex, 1);
            return { success: true, id: taskId };
        }

        await API.deleteAsync('/todos/' + taskId);
        return { success: true, id: taskId };
    }

    function getStats(tasks) {
        var total = tasks.length;
        var completed = tasks.filter(function (t) { return t.completed; }).length;
        var pending = total - completed;
        return {
            total: total,
            completed: completed,
            pending: pending,
            completionRate: total > 0 ? Math.round((completed / total) * 100) : 0
        };
    }

    function filterTasks(tasks, filter) {
        switch (filter) {
            case 'completed':
                return tasks.filter(function (t) { return t.completed; });
            case 'pending':
                return tasks.filter(function (t) { return !t.completed; });
            default:
                return tasks;
        }
    }

    function searchTasks(tasks, query) {
        var lowerQuery = query.toLowerCase();
        return tasks.filter(function (task) {
            return task.title.toLowerCase().includes(lowerQuery);
        });
    }

    function getLocalTasks() {
        return localTasks.slice();
    }

    function clearLocalTasks() {
        localTasks = [];
        nextLocalId = 1000;
    }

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
})();

window.Tasks = Tasks;
