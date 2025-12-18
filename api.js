var API = (function () {
    var BASE_URL = 'https://jsonplaceholder.typicode.com';

    var axiosInstance = axios.create({
        baseURL: BASE_URL,
        timeout: 10000,
        headers: {
            'Content-Type': 'application/json'
        }
    });

    axiosInstance.interceptors.request.use(
        function (config) {
            console.log('[API Request]', config.method.toUpperCase(), config.url);
            return config;
        },
        function (error) {
            console.error('[API Request Error]', error);
            return Promise.reject(error);
        }
    );

    axiosInstance.interceptors.response.use(
        function (response) {
            console.log('[API Response]', response.status, response.config.url);
            return response;
        },
        function (error) {
            console.error('[API Response Error]', error.message);
            var customError = {
                message: error.response ? error.response.data.message : error.message,
                status: error.response ? error.response.status : null,
                data: error.response ? error.response.data : null
            };
            return Promise.reject(customError);
        }
    );

    function get(endpoint, params) {
        return axiosInstance.get(endpoint, { params: params })
            .then(function (response) {
                return response.data;
            });
    }

    function post(endpoint, data) {
        return axiosInstance.post(endpoint, data)
            .then(function (response) {
                return response.data;
            });
    }

    function put(endpoint, data) {
        return axiosInstance.put(endpoint, data)
            .then(function (response) {
                return response.data;
            });
    }

    function patch(endpoint, data) {
        return axiosInstance.patch(endpoint, data)
            .then(function (response) {
                return response.data;
            });
    }

    function del(endpoint) {
        return axiosInstance.delete(endpoint)
            .then(function (response) {
                return response.data;
            });
    }

    async function getAsync(endpoint, params) {
        try {
            var response = await axiosInstance.get(endpoint, { params: params });
            return response.data;
        } catch (error) {
            throw error;
        }
    }

    async function postAsync(endpoint, data) {
        try {
            var response = await axiosInstance.post(endpoint, data);
            return response.data;
        } catch (error) {
            throw error;
        }
    }

    async function putAsync(endpoint, data) {
        try {
            var response = await axiosInstance.put(endpoint, data);
            return response.data;
        } catch (error) {
            throw error;
        }
    }

    async function patchAsync(endpoint, data) {
        try {
            var response = await axiosInstance.patch(endpoint, data);
            return response.data;
        } catch (error) {
            throw error;
        }
    }

    async function deleteAsync(endpoint) {
        try {
            var response = await axiosInstance.delete(endpoint);
            return response.data;
        } catch (error) {
            throw error;
        }
    }

    function batchRequests(requests) {
        return Promise.all(requests);
    }

    function sequentialRequests(requestFunctions) {
        return requestFunctions.reduce(function (promiseChain, currentFunction) {
            return promiseChain.then(function (results) {
                return currentFunction().then(function (result) {
                    results.push(result);
                    return results;
                });
            });
        }, Promise.resolve([]));
    }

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
})();

window.API = API;
