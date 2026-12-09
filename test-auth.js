require('dotenv').config();

const authModel = require('./src/modules/auth/auth.model');
const { sql } = require('./src/config/database');

async function testAuth() {

    try {

        const user = await authModel.findUserByEmail(
            'maya.admin@eample.com'
        );

        if (user) {
            console.log('User found successfully!');
            console.log('Name:', user.FullName);
            console.log('Role:', user.RoleName);
            console.log('Status:', user.IsActive);
        } else {
            console.log('User not found');
        }

    } catch (error) {

        console.error(error.message);

    } finally {

        await sql.close();

    }
}

testAuth();