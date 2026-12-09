const projectsModel = require('./projects.model');

async function listProjects() {
    return await projectsModel.getAllProjects();
}

async function addProject({ clientId, serviceId, title, description, budget, deadline }) {
    if (!clientId || !serviceId || !title || !description || !budget || !deadline) {
        const err = new Error('clientId, serviceId, title, description, budget, and deadline are required.');
        err.statusCode = 400;
        throw err;
    }

    if (Number(budget) <= 0) {
        const err = new Error('budget must be greater than 0.');
        err.statusCode = 400;
        throw err;
    }

    return await projectsModel.createProject({
        clientId: Number(clientId),
        serviceId: Number(serviceId),
        title: title.trim(),
        description: description.trim(),
        budget: Number(budget),
        deadline
    });
}

module.exports = { listProjects, addProject };
