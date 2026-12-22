const db = require('../config/db.js');

const User = {
    create: async (name, email, hashedPassword) => {
        const sql = `INSERT INTO users (Name, Email, Password) VALUES (?, ?, ?)`;
        const [result] = await db.execute(sql, [name, email, hashedPassword]);
        return result;
    },

    findByEmail: async (email) => {
        const sql = `SELECT * FROM users WHERE Email = ?`;
        const [rows] = await db.execute(sql, [email]);
        return rows[0];
    }
};

module.exports = User;
