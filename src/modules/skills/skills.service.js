const skillsmodel = require('./skills.model');

async function listSkills() {
    return await skillsmodel.getAllSkills();
}

async function addNewSkill(skillName, description) {
    if (!skillName || typeof skillName !== 'string' || !skillName.trim()) {
        const error = new Error('Brother SkillName is required and cannot be empty.');
        error.statusCode = 400;
        throw error;
    }

    return await skillsmodel.createSkill(
        skillName.trim(),
        description ? description.trim() : null
    );
}

module.exports = { listSkills, addNewSkill };
