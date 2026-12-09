const bcrypt = require('bcryptjs');
const authModel = require('./auth.model');

async function registerUser({ fullName, email, password, accountType }) {
    if (!fullName || !email || !password || !accountType) {
        const err = new Error('fullName, email, password, and accountType are required.');
        err.statusCode = 400;
        throw err;
    }

    const existing = await authModel.findUserByEmail(email.trim().toLowerCase());
    if (existing) {
        const err = new Error('An account with this email already exists.');
        err.statusCode = 409;
        throw err;
    }

    const role = await authModel.getRoleByName(accountType.trim());
    if (!role) {
        const err = new Error(`Invalid accountType: ${accountType}. Must match a Role in the database (e.g., Client or Freelancer).`);
        err.statusCode = 400;
        throw err;
    }

    const passwordHash = await bcrypt.hash(password, 10);

    return await authModel.createUserWithProfile({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        passwordHash,
        roleId: role.RoleID,
        roleName: role.RoleName
    });
}

async function loginUser({ email, password }) {
    if (!email || !password) {
        const err = new Error('email and password are required.');
        err.statusCode = 400;
        throw err;
    }

    const user = await authModel.findUserByEmail(email.trim().toLowerCase());
    if (!user || !user.IsActive) {
        const err = new Error('Invalid email or password.');
        err.statusCode = 401;
        throw err;
    }

    const isMatch = await bcrypt.compare(password, user.PasswordHash);
    if (!isMatch) {
        const err = new Error('Invalid email or password.');
        err.statusCode = 401;
        throw err;
    }

    return {
        UserID: user.UserID,
        FullName: user.FullName,
        Email: user.Email,
        RoleID: user.RoleID,
        RoleName: user.RoleName
    };
}

module.exports = { registerUser, loginUser };
