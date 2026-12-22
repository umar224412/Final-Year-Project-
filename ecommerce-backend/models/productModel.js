const db = require('../config/db');

const Product = {
    getAll: async () => {
        const [rows] = await db.execute('SELECT * FROM products');
        return rows;
    },

    getById: async (id) => {
        const [rows] = await db.execute('SELECT * FROM products WHERE ProductID = ?', [id]);
        return rows[0];
    },

    getByName: async (name) => {
        const [rows] = await db.execute('SELECT * FROM products WHERE ProductName = ?', [name]);
        return rows[0];
    }
};

module.exports = Product;
