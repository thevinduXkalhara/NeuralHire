const { sql, poolPromise } = require('../../config/database');

async function getAllReviews() {
    const pool = await poolPromise;
    const result = await pool.request().query(`
        SELECT 
            r.ReviewID,
            r.ProjectID,
            r.ReviewerID,
            r.RevieweeID,
            r.Rating,
            r.Comment,
            r.CreatedAt,
            p.Title AS ProjectTitle,
            ru.FullName AS ReviewerName,
            ee.FullName AS RevieweeName
        FROM dbo.Reviews r
        JOIN dbo.Projects p ON r.ProjectID = p.ProjectID
        JOIN dbo.Users ru ON r.ReviewerID = ru.UserID
        JOIN dbo.Users ee ON r.RevieweeID = ee.UserID
        ORDER BY r.CreatedAt DESC
    `);
    return result.recordset;
}

async function getReviewsByUser(userId) {
    const pool = await poolPromise;
    const result = await pool.request()
        .input('UserID', sql.Int, userId)
        .query(`
            SELECT 
                r.ReviewID,
                r.ProjectID,
                r.ReviewerID,
                r.RevieweeID,
                r.Rating,
                r.Comment,
                r.CreatedAt,
                p.Title AS ProjectTitle,
                ru.FullName AS ReviewerName
            FROM dbo.Reviews r
            JOIN dbo.Projects p ON r.ProjectID = p.ProjectID
            JOIN dbo.Users ru ON r.ReviewerID = ru.UserID
            WHERE r.RevieweeID = @UserID
            ORDER BY r.CreatedAt DESC
        `);
    return result.recordset;
}

async function createReview({ projectId, reviewerId, revieweeId, rating, comment }) {
    const pool = await poolPromise;
    const result = await pool.request()
        .input('ProjectID', sql.Int, projectId)
        .input('ReviewerID', sql.Int, reviewerId)
        .input('RevieweeID', sql.Int, revieweeId)
        .input('Rating', sql.Int, rating)
        .input('Comment', sql.NVarChar(1000), comment || '')
        .query(`
            INSERT INTO dbo.Reviews (ProjectID, ReviewerID, RevieweeID, Rating, Comment)
            OUTPUT INSERTED.*
            VALUES (@ProjectID, @ReviewerID, @RevieweeID, @Rating, @Comment)
        `);
    return result.recordset[0];
}

module.exports = {
    getAllReviews,
    getReviewsByUser,
    createReview
};
