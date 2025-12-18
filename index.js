const input = document.getElementById("todoInput");
const list = document.getElementById("todoList");
const status = document.getElementById("status");

function saveTodoAsync(task) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (!task.trim()) {
                reject("Task cannot be empty");
            } else {
                resolve(task);
            }
        }, 500);
    });
}

function addTask() {
    saveTodoAsync(input.value)
        .then(task => {
            const li = document.createElement("li");
            li.textContent = task;
            list.appendChild(li);

            input.value = "";
            window.alert("Task added successfully");
            status.textContent = "Task added successfully";
        })
        .catch(err => {
            status.textContent = err;
        });
}

function clearTasks() {
    list.innerHTML = "";
    status.textContent = "";
}
function addNumbers() {
    const num1 = document.getElementById("num1");
    const num2 = document.getElementById("num2");
    const result = document.getElementById("result");
    Promise.resolve()
        .then(() => {
            if (!num1.value.trim() || !num2.value.trim()) {
                throw new Error("Numbers cannot be empty");
            }
            return Number(num1.value) + Number(num2.value);
        })
        .then(sum => {
            result.textContent = sum;
        })
        .catch(err => {
            result.textContent = err.message;
        });
}
