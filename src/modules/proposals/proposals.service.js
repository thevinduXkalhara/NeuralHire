const proposalsModel = require('./proposals.model');

async function listProposals() {
    return await proposalsModel.getAllProposals();
}

async function submitProposal({ projectId, userId, coverLetter, proposedBudget, deliveryDays }) {
    if (!projectId || !userId || !coverLetter || !proposedBudget || !deliveryDays) {
        const err = new Error('All proposal fields are required.');
        err.statusCode = 400;
        throw err;
    }

    const freelancerId = await proposalsModel.getFreelancerIdByUserId(userId);
    if (!freelancerId) {
        const err = new Error('Only registered Freelancers can submit proposals.');
        err.statusCode = 403;
        throw err;
    }

    return await proposalsModel.createProposal({
        projectId,
        freelancerId,
        coverLetter,
        proposedBudget,
        deliveryDays
    });
}

async function acceptProposal(proposalId, userId) {

    const id = Number(proposalId);

    if (
        !Number.isInteger(id) ||
        id <= 0 ||
        id > 2147483647
    ) {
        const err = new Error('Invalid proposal ID.');

        err.statusCode = 400;

        throw err;
    }

    return await proposalsModel.acceptProposal(
        id,
        userId
    );
}

module.exports = { listProposals, submitProposal,acceptProposal };
