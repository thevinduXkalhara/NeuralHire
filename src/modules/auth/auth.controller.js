const authService = require('./auth.service');

//display login.ejs
function showLogin(req, res) {
    res.render('auth/login', {
        error: null
    });
}

async function register(req, res) {
    try {

        const user = await authService.registerUser(
            req.body || {}
        );

        res.status(201).json({
            message: 'Account created successfully',
            data: user
        });

    } catch (err) {

        // SQL Server duplicate key errors
        if (err.number === 2601 || err.number === 2627) {
            return res.status(409).json({
                error: 'Account already exists.'
            });
        }

        if ([400, 409].includes(err.statusCode)) {
            return res.status(err.statusCode).json({
                error: err.message
            });
        }

        console.error(err);

        res.status(500).json({
            error: 'Registration failed. Please try again.'
        });
    }
}

async function login(req, res) {
    try {

        const { email, password } = req.body || {};

        // Validate inputs
        if (typeof email !== 'string' ||
            typeof password !== 'string') {

            return res.status(400).json({
                error: 'Email and password are required.'
            });
        }

        // Authenticate user
        const user = await authService.loginUser({
            email,
            password
        });

        // Create a new session
        req.session.regenerate((err) => {

            if (err) {
                return res.status(500).json({
                    error: 'Session creation failed.'
                });
            }

            // Store authenticated user
            req.session.user = user;

            // Save session
            req.session.save((err) => {

                if (err) {
                    return res.status(500).json({
                        error: 'Session saving failed.'
                    });
                }

                res.status(200).json({
                    message: 'Login successful',
                    data: user
                });

            });
        });

    } catch (err) {

        if ([400, 401].includes(err.statusCode)) {
            return res.status(err.statusCode).json({
                error: err.message
            });
        }

        console.error(err);

        res.status(500).json({
            error: 'Internal server error.'
        });
    }
}

async function loginWeb(req, res, next) {
    try {
        const { email, password } = req.body || {};

        if (typeof email !== 'string' ||
            typeof password !== 'string') {
            return res.status(400).render('auth/login', {
                error: 'Email and password are required.'
            });
        }

        // Verify login credentials
        const user = await authService.loginUser({
            email,
            password
        });

        // Dashboard destinations
        const dashboards = new Map([
            ['client', '/client/dashboard'],
            ['freelancer', '/freelancer/dashboard'],
            ['admin', '/admin/dashboard'],
            ['administrator', '/admin/dashboard'],
            ['manager', '/manager/dashboard']
        ]);

        const role = user.RoleName.trim().toLowerCase();
        const destination = dashboards.get(role);

        if (!destination) {
            return res.sendStatus(403);
        }

        // Create a new login session
        req.session.regenerate((err) => {
            if (err) return next(err);

            req.session.user = user;

            req.session.save((err) => {
                if (err) return next(err);

                res.redirect(303, destination);
            });
        });

    } catch (err) {
        if ([400, 401].includes(err.statusCode)) {
            return res.status(err.statusCode)
                .render('auth/login', {
                    error: err.message
                });
        }

        next(err);
    }
}

function logout(req, res) {

    req.session.destroy((err) => {

        if (err) {
            return res.status(500).json({
                error: 'Logout failed.'
            });
        }

        res.clearCookie('connect.sid');

        return res.redirect('/login');
    });
}

module.exports = { register, login ,showLogin,loginWeb,logout};
