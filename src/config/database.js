const useWindowsAuth = process.env.DB_AUTH === 'windows';
const sql = useWindowsAuth ? require('mssql/msnodesqlv8') : require('mssql');

function getDbConfig() {
    const server = process.env.DB_SERVER;
    const database = process.env.DB_NAME;

    if (!server || !database) {
        throw new Error('Missing required .env variables: DB_SERVER and DB_NAME.');
    }

    if (useWindowsAuth) {
        return {
            connectionString: [
                'Driver={ODBC Driver 18 for SQL Server}',
                `Server=${server}`,
                `Database=${database}`,
                'Trusted_Connection=Yes',
                'Encrypt=Yes',
                'TrustServerCertificate=Yes'
            ].join(';')
        };
    }

    const user = process.env.DB_USER;
    const password = process.env.DB_PASSWORD;

    if (!user || !password) {
        throw new Error('Missing required .env variables: DB_USER and DB_PASSWORD.');
    }

    return {
        user,
        password,
        server,
        port: parseInt(process.env.DB_PORT, 10) || 1433,
        database,
        options: {
            encrypt: true,
            trustServerCertificate: true
        }
    };
}

const poolPromise = new sql.ConnectionPool(getDbConfig())
    .connect()
    .then(pool => {
        console.log('Connected to IMR NeuralHire SQL Server');
        return pool;
    })
    .catch(err => {
        console.error('Database connection failed:', err);
        throw err;
    });

module.exports = { sql, poolPromise };
