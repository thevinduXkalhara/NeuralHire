const { poolPromise } = require('./src/config/database');

async function testConnection() {
    const pool = await poolPromise;

    try {
        const result = await pool.request().query(
            'SELECT DB_NAME() AS DatabaseName'
        );
        console.log('Connected to:', result.recordset[0].DatabaseName);
    } finally {
        await pool.close();
    }
}

testConnection().catch(error => {
    console.error('Database connection failed:', error.message);
    process.exitCode = 1;
});