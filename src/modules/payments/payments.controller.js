const paymentsService = require('./payments.service');


// Create payment

async function createPayment(req, res) {

    try {

        const userId = req.session.user.UserID;

        const payment =
            await paymentsService.createPayment(
                userId,
                req.body
            );

        return res.status(201).json({

            success: true,

            message: 'Simulated payment recorded successfully.',

            data: payment

        });

    } catch (err) {

        if (err.statusCode === 400) {

            return res.status(400).json({
                success: false,
                error: err.message
            });
        }

        if (err.number === 50020) {

            return res.status(404).json({
                success: false,
                error: 'Assignment unavailable.'
            });
        }

        if (err.number === 50021) {

            return res.status(409).json({
                success: false,
                error: 'Payment already exists.'
            });
        }

        console.error(err);

        return res.status(500).json({
            success: false,
            error: 'Payment operation failed.'
        });
    }
}


// Retrieve payment history

async function getMyPayments(req, res) {

    try {

        const user = req.session.user;

        const role = user.RoleName
            .trim()
            .toLowerCase();

        const payments =
            await paymentsService.listMyPayments(
                user.UserID,
                role
            );

        return res.status(200).json({

            success: true,

            count: payments.length,

            data: payments

        });

    } catch (err) {

        console.error(err);

        return res.status(500).json({
            success: false,
            error: 'Unable to retrieve payments.'
        });
    }
}


module.exports = {
    createPayment,
    getMyPayments
};