// Webpage role authorization

function requireRole(...allowedRoles) {

    return (req, res, next) => {

        const user = req.session?.user;

        if (!user) {
            return res.redirect('/login');
        }

        const role = String(user.RoleName || '')
            .trim()
            .toLowerCase();

        if (!allowedRoles.includes(role)) {
            return res.status(403).send('Access denied');
        }

        next();
    };
}


// API role authorization

function requireApiRole(...allowedRoles) {

    return (req, res, next) => {

        const user = req.session?.user;

        if (!user) {
            return res.status(401).json({
                error: 'Authentication required.'
            });
        }

        const role = String(user.RoleName || '')
            .trim()
            .toLowerCase();

        if (!allowedRoles.includes(role)) {
            return res.status(403).json({
                error: 'Access denied.'
            });
        }

        next();
    };
}


module.exports = {
    requireRole,
    requireApiRole
};