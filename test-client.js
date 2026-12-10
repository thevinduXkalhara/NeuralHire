require('dotenv').config();

const clientModel = require('./src/modules/clients/client.model');

const { poolPromise } = require('./src/config/database');

async function testClient() {

    let pool;

    try {

        pool = await poolPromise;

        const profile = await clientModel.getProfileByUserId(3);

        if (profile) {
            console.log('Client profile found!');
            console.log(profile);
        } else {
            console.log('Client profile not found.');
        }

    } catch (err) {

        console.error(err.message);

    } finally {

        if (pool) {
            await pool.close();
        }

    }
}

testClient();