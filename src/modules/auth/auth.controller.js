const authService = require('./auth.service');

async function register(req, res) {
    try {
        const user = await authService.registerUser(req.body);
        res.status(201).json({ message: 'Account created successfully', data: user });
    } catch (err) {
        res.status(err.statusCode || 500).json({ error: err.message });
    }
}

async function login(req, res) {
    try {
        const user = await authService.loginUser(req.body);
        res.status(200).json({ message: 'Login successful', data: user });
    } catch (err) {
        res.status(err.statusCode || 500).json({ error: err.message });
    }
}

module.exports = { register, login };
