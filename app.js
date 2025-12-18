var App = (function () {
    var state = {
        users: [],
        tasks: [],
        currentFilter: 'all',
        isLoading: false
    };

    var elements = {};

    function init() {
        cacheElements();
        bindEvents();
        loadInitialData();
    }

    function cacheElements() {
        elements.totalTasks = document.getElementById('totalTasks');
        elements.totalUsers = document.getElementById('totalUsers');
        elements.completedTasks = document.getElementById('completedTasks');
        elements.pendingTasks = document.getElementById('pendingTasks');
        elements.userList = document.getElementById('userList');
        elements.taskList = document.getElementById('taskList');
        elements.addUserBtn = document.getElementById('addUserBtn');
        elements.addTaskBtn = document.getElementById('addTaskBtn');
        elements.userModal = document.getElementById('userModal');
        elements.taskModal = document.getElementById('taskModal');
        elements.userForm = document.getElementById('userForm');
        elements.taskForm = document.getElementById('taskForm');
        elements.taskUserSelect = document.getElementById('taskUserSelect');
        elements.filterBtns = document.querySelectorAll('.filter-btn');
        elements.toastContainer = document.getElementById('toastContainer');
    }

    function bindEvents() {
        elements.addUserBtn.addEventListener('click', function () {
            openModal('user');
        });

        elements.addTaskBtn.addEventListener('click', function () {
            openModal('task');
        });

        elements.userForm.addEventListener('submit', handleUserSubmit);
        elements.taskForm.addEventListener('submit', handleTaskSubmit);

        document.querySelectorAll('.modal-close').forEach(function (btn) {
            btn.addEventListener('click', closeAllModals);
        });

        document.querySelectorAll('.modal-overlay').forEach(function (overlay) {
            overlay.addEventListener('click', function (e) {
                if (e.target === overlay) {
                    closeAllModals();
                }
            });
        });

        elements.filterBtns.forEach(function (btn) {
            btn.addEventListener('click', function () {
                var filter = btn.dataset.filter;
                setFilter(filter);
            });
        });
    }

    function loadInitialData() {
        Utils.showLoading(elements.userList);
        Utils.showLoading(elements.taskList);

        Promise.all([
            Users.fetchAll(),
            Tasks.fetchAll()
        ])
            .then(function (results) {
                state.users = results[0];
                state.tasks = results[1];
                renderUsers();
                renderTasks();
                updateDashboard();
                populateUserSelect();
                showToast('Data loaded successfully', 'success');
            })
            .catch(function (error) {
                showToast('Error loading data: ' + error.message, 'error');
            });
    }

    async function loadInitialDataAsync() {
        Utils.showLoading(elements.userList);
        Utils.showLoading(elements.taskList);

        try {
            var usersPromise = Users.fetchAllAsync();
            var tasksPromise = Tasks.fetchAllAsync();

            state.users = await usersPromise;
            state.tasks = await tasksPromise;

            renderUsers();
            renderTasks();
            updateDashboard();
            populateUserSelect();
            showToast('Data loaded successfully', 'success');
        } catch (error) {
            showToast('Error loading data: ' + error.message, 'error');
        }
    }

    function updateDashboard() {
        var stats = Tasks.getStats(state.tasks);
        elements.totalTasks.textContent = stats.total;
        elements.completedTasks.textContent = stats.completed;
        elements.pendingTasks.textContent = stats.pending;
        elements.totalUsers.textContent = state.users.length;
    }

    function renderUsers() {
        if (state.users.length === 0) {
            Utils.showEmptyState(elements.userList, '👤', 'No users yet. Add one!');
            return;
        }

        elements.userList.innerHTML = '';

        state.users.forEach(function (user) {
            var userItem = Utils.createElement('li', { className: 'user-item' }, [
                Utils.createElement('div', { className: 'user-info' }, [
                    Utils.createElement('div', { className: 'user-avatar' },
                        Utils.getInitials(user.name)
                    ),
                    Utils.createElement('div', null, [
                        Utils.createElement('div', { className: 'user-name' }, user.name),
                        Utils.createElement('div', { className: 'user-email' }, user.email)
                    ])
                ]),
                Utils.createElement('button', {
                    className: 'btn-icon',
                    onclick: function () { deleteUser(user.id); }
                }, '🗑️')
            ]);
            elements.userList.appendChild(userItem);
        });
    }

    function renderTasks() {
        var filteredTasks = Tasks.filter(state.tasks, state.currentFilter);

        if (filteredTasks.length === 0) {
            var message = state.currentFilter === 'all'
                ? 'No tasks yet. Create one!'
                : 'No ' + state.currentFilter + ' tasks';
            Utils.showEmptyState(elements.taskList, '📋', message);
            return;
        }

        elements.taskList.innerHTML = '';

        filteredTasks.forEach(function (task) {
            var user = state.users.find(function (u) { return u.id === task.userId; });
            var userName = user ? user.name : 'Unknown';

            var taskItem = Utils.createElement('li', {
                className: 'task-item' + (task.completed ? ' completed' : '')
            }, [
                Utils.createElement('div', { className: 'task-info' }, [
                    Utils.createElement('div', {
                        className: 'task-checkbox' + (task.completed ? ' checked' : ''),
                        onclick: function () { toggleTaskComplete(task.id, task.completed); }
                    }),
                    Utils.createElement('div', null, [
                        Utils.createElement('div', { className: 'task-title' }, task.title),
                        Utils.createElement('span', { className: 'task-assignee' }, userName)
                    ])
                ]),
                Utils.createElement('div', { className: 'task-actions' }, [
                    Utils.createElement('button', {
                        className: 'btn-icon',
                        onclick: function () { deleteTask(task.id); }
                    }, '🗑️')
                ])
            ]);
            elements.taskList.appendChild(taskItem);
        });
    }

    function populateUserSelect() {
        elements.taskUserSelect.innerHTML = '<option value="">Select User</option>';

        state.users.forEach(function (user) {
            var option = Utils.createElement('option', { value: user.id }, user.name);
            elements.taskUserSelect.appendChild(option);
        });
    }

    function openModal(type) {
        if (type === 'user') {
            elements.userModal.classList.add('active');
        } else if (type === 'task') {
            populateUserSelect();
            elements.taskModal.classList.add('active');
        }
    }

    function closeAllModals() {
        document.querySelectorAll('.modal-overlay').forEach(function (modal) {
            modal.classList.remove('active');
        });
        elements.userForm.reset();
        elements.taskForm.reset();
    }

    async function handleUserSubmit(e) {
        e.preventDefault();

        var formData = new FormData(elements.userForm);
        var userData = {
            name: formData.get('userName'),
            email: formData.get('userEmail')
        };

        try {
            var newUser = await Users.createAsync(userData);
            state.users.push(newUser);
            renderUsers();
            updateDashboard();
            populateUserSelect();
            closeAllModals();
            showToast('User created successfully!', 'success');
        } catch (error) {
            showToast('Error: ' + error.message, 'error');
        }
    }

    async function handleTaskSubmit(e) {
        e.preventDefault();

        var formData = new FormData(elements.taskForm);
        var taskData = {
            title: formData.get('taskTitle'),
            userId: parseInt(formData.get('taskUser')),
            completed: false
        };

        try {
            var newTask = await Tasks.createAsync(taskData);
            state.tasks.unshift(newTask);
            renderTasks();
            updateDashboard();
            closeAllModals();
            showToast('Task created successfully!', 'success');
        } catch (error) {
            showToast('Error: ' + error.message, 'error');
        }
    }

    async function deleteUser(userId) {
        try {
            await Users.deleteAsync(userId);
            state.users = state.users.filter(function (u) { return u.id !== userId; });
            renderUsers();
            updateDashboard();
            populateUserSelect();
            showToast('User deleted', 'info');
        } catch (error) {
            showToast('Error: ' + error.message, 'error');
        }
    }

    async function toggleTaskComplete(taskId, currentStatus) {
        try {
            await Tasks.toggleCompleteAsync(taskId, currentStatus);
            state.tasks = state.tasks.map(function (t) {
                if (t.id === taskId) {
                    t.completed = !currentStatus;
                }
                return t;
            });
            renderTasks();
            updateDashboard();
        } catch (error) {
            showToast('Error: ' + error.message, 'error');
        }
    }

    async function deleteTask(taskId) {
        try {
            await Tasks.deleteAsync(taskId);
            state.tasks = state.tasks.filter(function (t) { return t.id !== taskId; });
            renderTasks();
            updateDashboard();
            showToast('Task deleted', 'info');
        } catch (error) {
            showToast('Error: ' + error.message, 'error');
        }
    }

    function setFilter(filter) {
        state.currentFilter = filter;

        elements.filterBtns.forEach(function (btn) {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });

        renderTasks();
    }

    function showToast(message, type) {
        type = type || 'info';
        var toast = Utils.createElement('div', { className: 'toast ' + type }, message);
        elements.toastContainer.appendChild(toast);

        setTimeout(function () {
            toast.style.animation = 'slideIn 0.3s ease reverse';
            setTimeout(function () {
                toast.remove();
            }, 300);
        }, 3000);
    }

    function refreshData() {
        loadInitialData();
    }

    return {
        init: init,
        refresh: refreshData,
        getState: function () { return state; }
    };
})();

document.addEventListener('DOMContentLoaded', function () {
    App.init();
});

window.App = App;
