const db = require('../config/db');

const Feedback = {
    create: async (userId, productId, rating, reviewText, sentiment) => {
        const sql = 'INSERT INTO feedback (UserID, ProductID, Rating, ReviewText, Sentiment) VALUES (?, ?, ?, ?, ?)';
        const [result] = await db.execute(sql, [userId, productId, rating, reviewText, sentiment]);
        return result;
    },

    getByProductId: async (productId) => {
        const sql = `
            SELECT feedback.*, users.Name as UserName 
            FROM feedback 
            JOIN users ON feedback.UserID = users.UserID 
            WHERE feedback.ProductID = ?
        `;
        const [rows] = await db.execute(sql, [productId]);
        return rows;
    }
};

module.exports = Feedback;
