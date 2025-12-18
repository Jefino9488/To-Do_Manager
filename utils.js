const Utils = {
    delay: function (ms) {
        return new Promise(function (resolve) {
            setTimeout(resolve, ms);
        });
    },

    debounce: function (func, wait) {
        let timeout;
        return function executedFunction() {
            const context = this;
            const args = arguments;
            const later = function () {
                timeout = null;
                func.apply(context, args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    formatDate: function (date) {
        const options = {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        return new Date(date).toLocaleDateString('en-US', options);
    },

    generateId: function () {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },

    createElement: function (tag, attributes, children) {
        const element = document.createElement(tag);

        if (attributes) {
            Object.keys(attributes).forEach(function (key) {
                if (key === 'className') {
                    element.className = attributes[key];
                } else if (key === 'dataset') {
                    Object.keys(attributes[key]).forEach(function (dataKey) {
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
                children.forEach(function (child) {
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
    },

    showLoading: function (container) {
        const loading = Utils.createElement('div', { className: 'loading' },
            Utils.createElement('div', { className: 'spinner' })
        );
        container.innerHTML = '';
        container.appendChild(loading);
    },

    showEmptyState: function (container, icon, message) {
        const emptyState = Utils.createElement('div', { className: 'empty-state' }, [
            Utils.createElement('div', { className: 'empty-state-icon' }, icon),
            Utils.createElement('p', null, message)
        ]);
        container.innerHTML = '';
        container.appendChild(emptyState);
    },

    getInitials: function (name) {
        return name
            .split(' ')
            .map(function (word) { return word[0]; })
            .join('')
            .toUpperCase()
            .substring(0, 2);
    },

    retry: function (fn, retries, delay) {
        retries = retries || 3;
        delay = delay || 1000;

        return new Promise(function (resolve, reject) {
            function attempt(remainingRetries) {
                fn()
                    .then(resolve)
                    .catch(function (error) {
                        if (remainingRetries > 0) {
                            Utils.delay(delay).then(function () {
                                attempt(remainingRetries - 1);
                            });
                        } else {
                            reject(error);
                        }
                    });
            }
            attempt(retries);
        });
    },

    promiseTimeout: function (promise, ms) {
        const timeout = new Promise(function (_, reject) {
            setTimeout(function () {
                reject(new Error('Operation timed out'));
            }, ms);
        });
        return Promise.race([promise, timeout]);
    }
};

window.Utils = Utils;
