const servicesModel = require('./services.model');

async function listServices() {
    return await servicesModel.getAllServices();
}

async function addService(serviceName, description) {
    if (!serviceName || !serviceName.trim()) {
        const error = new Error('serviceName is required.');
        error.statusCode = 400;
        throw error;
    }
    return await servicesModel.createService(
        serviceName.trim(),
        description ? description.trim() : null
    );
}

module.exports = { listServices, addService };
