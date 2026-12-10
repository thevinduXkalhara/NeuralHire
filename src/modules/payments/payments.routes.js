const express = require('express');

const router = express.Router();

const paymentsController = require('./payments.controller');

const { requireApiAuth } =
    require('../../middleware/auth.middleware');

const { requireApiRole } =
    require('../../middleware/role.middleware');


// Require authentication

router.use(requireApiAuth);


// Create payment - Client only

router.post(
    '/',
    requireApiRole('client'),
    paymentsController.createPayment
);


// Retrieve payment history

router.get(
    '/',
    requireApiRole('client', 'freelancer'),
    paymentsController.getMyPayments
);


router.get(
    '/my-payments',
    requireApiRole('client', 'freelancer'),
    paymentsController.getMyPayments
);


module.exports = router;