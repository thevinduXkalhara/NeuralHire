const skillsService = require('./skills.service');

async function getSkills(req, res) {
    try {
        const skills = await skillsService.listSkills();
        res.status(200).json({ count: skills.length, data: skills });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
}

async function postSkill(req, res) {
    try {
        const { skillName, description } = req.body;
        const createdSkill = await skillsService.addNewSkill(skillName, description);
        res.status(201).json({
            message: 'Skill created successfully.',
            data: createdSkill
        });
    } catch (err) {
        res.status(err.statusCode || 500).json({ error: err.message });
    }
}

module.exports = { getSkills, postSkill };
