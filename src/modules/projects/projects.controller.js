const projectsService = require('./projects.service');

async function getProjects(req, res) {
    try {
        const projects = await projectsService.listProjects();
        res.status(200).json({ count: projects.length, data: projects });
    } catch (err) {
        res.status(err.statusCode || 500).json({ error: err.message });
    }
}

async function postProject(req, res) {
    try {
        const created = await projectsService.addProject(req.body);
        res.status(201).json({ message: 'Project created', data: created });
    } catch (err) {
        res.status(err.statusCode || 500).json({ error: err.message });
    }
}

module.exports = { getProjects, postProject };
