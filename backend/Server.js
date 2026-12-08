const express = require('express');
const sql = require('mssql');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const dbConfig = {
    user: 'sa',
    password: 'Budwin@1234',
    server: 'localhost',
    port: 1433,
    database: 'NeuralHire',
    options: {
        encrypt: true,
        trustServerCertificate: true
    }
};

let pool;
sql.connect(dbConfig)
    .then(p => {
        pool = p;
        console.log('Connected to NeuralHire SQL Server!');
    })
    .catch(err => console.error('Database connection failed:', err));

app.get('/api/projects', async (req, res) => {
    try {
        const result = await pool.request().query('SELECT * FROM dbo.Projects');
        res.json(result.recordset);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/freelancers', async (req, res) => {
    try {
        const result = await pool.request().execute('dbo.sp_GetAllFreelancers');
        res.json(result.recordset);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/proposals/:projectId', async (req, res) => {
    try {
        const result = await pool.request()
            .input('ProjectID', sql.Int, req.params.projectId)
            .execute('dbo.sp_GetProposalsByProject');
        res.json(result.recordset);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/payments/:assignmentId', async (req, res) => {
    try {
        const result = await pool.request()
            .input('AssignmentID', sql.Int, req.params.assignmentId)
            .execute('dbo.sp_GetPaymentsByAssignment');
        res.json(result.recordset);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/projects', async (req, res) => {
    const { ClientID, Title, Description, Budget, Deadline } = req.body;
    try {
        await pool.request()
            .input('ClientID', sql.Int, ClientID)
            .input('Title', sql.NVarChar(150), Title)
            .input('Description', sql.NVarChar(sql.MAX), Description)
            .input('Budget', sql.Decimal(12, 2), Budget)
            .input('Deadline', sql.Date, Deadline)
            .execute('dbo.sp_CreateProject');
        res.status(201).json({ message: 'Project created successfully!' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
