// Webpage authentication

function requireAuth(req, res, next) {

    if (!req.session?.user) {
        return res.redirect('/login');
    }

    next();
}


// API authentication

function requireApiAuth(req, res, next) {

    if (!req.session?.user) {
        return res.status(401).json({
            error: 'Authentication required.'
        });
    }

    next();
}


module.exports = {
    requireAuth,
    requireApiAuth
};