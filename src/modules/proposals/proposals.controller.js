const proposalsService = require('./proposals.service');

async function getProposals(req, res) {
    try {
        const proposals = await proposalsService.listProposals();
        res.status(200).json({ count: proposals.length, data: proposals });
    } catch (err) {
        res.status(err.statusCode || 500).json({ error: err.message });
    }
}

async function createProposal(req, res) {
    try {
        const proposal = await proposalsService.submitProposal(req.body);
        res.status(201).json({ message: 'Proposal submitted successfully', data: proposal });
    } catch (err) {
        res.status(err.statusCode || 500).json({ error: err.message });
    }
}

module.exports = { getProposals, createProposal };
