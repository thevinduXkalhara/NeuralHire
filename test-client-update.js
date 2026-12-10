require('dotenv').config();

const clientModel = require('./src/modules/clients/client.model');

const { poolPromise } = require('./src/config/database');

async function testUpdate() {

    let pool;

    try {

        pool = await poolPromise;

        const userId = 3;

        const profile = {

            fullName: 'Test Client',

            companyName: 'Neural Solutions',

            industry: 'Information Technology',

            companyDescription: 'AI and software development company',

            website: 'https://example.com'

        };

        await clientModel.updateProfile(userId, profile);

        console.log('Profile updated successfully!');

        const updatedProfile =
            await clientModel.getProfileByUserId(userId);

        console.log(updatedProfile);

    } catch (err) {

        console.error(err.message);

    } finally {

        if (pool) {
            await pool.close();
        }

    }
}

testUpdate();