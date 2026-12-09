const bcrypt = require('bcryptjs');
const authModel = require('./auth.model');

//register user
//check inputs required
async function registerUser({ fullName, email, password, accountType }) {

    // 1. Validate input types
    if (
        typeof fullName !== 'string' ||
        typeof email !== 'string' ||
        typeof password !== 'string' ||
        typeof accountType !== 'string'
    ) {
        const err = new Error('All fields are required.');
        err.statusCode = 400;
        throw err;
    }

    // 2. Clean input values
    fullName = fullName.trim();
    email = email.trim().toLowerCase();
    accountType = accountType.trim().toLowerCase();

    // 3. Validate full name
    if (fullName.length < 2 || fullName.length > 100) {
        const err = new Error('Invalid full name.');
        err.statusCode = 400;
        throw err;
    }

    // 4. Validate email
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email) || email.length > 254) {
        const err = new Error('Invalid email address.');
        err.statusCode = 400;
        throw err;
    }

    // 5. Validate password
    if (password.length < 8 ||
        Buffer.byteLength(password, 'utf8') > 72) {
        const err = new Error(
            'Password must contain at least 8 characters and no more than 72 bytes.'
        );
        err.statusCode = 400;
        throw err;
    }

    // 6. Restrict public registration roles
    const allowedRoles = {
        client: 'Client',
        freelancer: 'Freelancer'
    };

    if (!Object.hasOwn(allowedRoles, accountType)) {
        const err = new Error('Invalid account type.');
        err.statusCode = 400;
        throw err;
    }

    // 7. Check duplicate email
    const existing = await authModel.findUserByEmail(email);

    if (existing) {
        const err = new Error('An account with this email already exists.');
        err.statusCode = 409;
        throw err;
    }

    // 8. Retrieve role from database
    const role = await authModel.getRoleByName(
        allowedRoles[accountType]
    );

    if (!role) {
        const err = new Error('Account type is unavailable.');
        err.statusCode = 400;
        throw err;
    }

    // 9. Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // 10. Create account and profile
    return await authModel.createUserWithProfile({
        fullName,
        email,
        passwordHash,
        roleId: role.RoleID,
        roleName: role.RoleName
    });
}

//login user
//check inputs required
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

    //return user informations
    return {
        UserID: user.UserID,
        FullName: user.FullName,
        Email: user.Email,
        RoleID: user.RoleID,
        RoleName: user.RoleName
    };
}

module.exports = { registerUser, loginUser };
