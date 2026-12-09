const servicesService = require('./services.service');

async function getServices(req, res) {
    try {
        const services = await servicesService.listServices();
        res.status(200).json({ count: services.length, data: services });
    } catch (err) {
        res.status(err.statusCode || 500).json({ error: err.message });
    }
}

async function postService(req, res) {
    try {
        const { serviceName, description } = req.body;
        const created = await servicesService.addService(serviceName, description);
        res.status(201).json({ message: 'Service created', data: created });
    } catch (err) {
        res.status(err.statusCode || 500).json({ error: err.message });
    }
}

module.exports = { getServices, postService };
