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
        const proposal = await proposalsService.submitProposal({
         ...req.body,
         userId: req.session.user.UserID
        });
        
        res.status(201).json({ message: 'Proposal submitted successfully', data: proposal });
    } catch (err) {
        res.status(err.statusCode || 500).json({ error: err.message });
    }
}

async function acceptProposal(req, res) {

    try {

        const proposalId = req.params.id;

        const userId = req.session.user.UserID;

        const assignment =
            await proposalsService.acceptProposal(
                proposalId,
                userId
            );

        return res.status(201).json({

            message: 'Proposal accepted successfully.',

            data: assignment

        });

    } catch (err) {

        if (err.statusCode === 400) {
            return res.status(400).json({
                error: err.message
            });
        }

        if (err.number === 50010) {
            return res.status(404).json({
                error: 'Project unavailable or access denied.'
            });
        }

        if ([50011, 50012].includes(err.number)) {
            return res.status(409).json({
                error: err.message
            });
        }

        console.error(err);

        return res.status(500).json({
            error: 'Unable to accept proposal.'
        });
    }
}

module.exports = { getProposals, createProposal,acceptProposal };
