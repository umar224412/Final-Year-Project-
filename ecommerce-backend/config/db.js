const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'ecommerce_feedback_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Connection test on startup
(async () => {
    try {
        const connection = await pool.getConnection();
        console.log('Database connected successfully!');
        connection.release();
    } catch (error) {
        console.error('Database connection failed:', error.message);
        process.exit(1); // Stop the server if the database is unavailable
    }
})();

module.exports = pool;
