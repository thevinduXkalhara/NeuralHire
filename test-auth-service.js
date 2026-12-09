require('dotenv').config();

const authService = require('./src/modules/auth/auth.service');

const { poolPromise } = require('./src/config/database');

async function testLogin() {

    let pool;

    try {
        pool = await poolPromise;

        const user = await authService.loginUser({
            email: 'chamath12@gmail.com',
            password: '$2b$10$yFowkBOPfl73JK8vZLcIR.hCY.E3lX45zNraP/Z6bLD64/874lzCK'
        });

        console.log('Login successful!');
        console.log(user);

    } catch (error) {
        console.error('Login failed:', error.message);

    } finally {
        if (pool) {
            await pool.close();
        }
    }
}

testLogin();