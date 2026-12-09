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

module.exports = { requireRole };