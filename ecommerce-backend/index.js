const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const db = require('./config/db.js');
const adminAuth = require('./middleware/adminAuth');
const userRoutes = require('./routes/userRoutes');
const productRoutes = require('./routes/productRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../ECOMMERCE-FRONTEND')));

// ─── Public API Routes ────────────────────────────────────────────────────────
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/feedback', feedbackRoutes);

// ─── Admin Login ──────────────────────────────────────────────────────────────
app.post('/api/admin/login', async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password)
        return res.status(400).json({ success: false, message: 'Username and password are required' });
    if (username !== process.env.ADMIN_USER || password !== process.env.ADMIN_PASS)
        return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const jwt = require('jsonwebtoken');
    const token = jwt.sign({ role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '2h' });
    res.status(200).json({ success: true, message: 'Login successful', token });
});

// ─── Admin Pages ──────────────────────────────────────────────────────────────
app.get('/admin-login.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin-private', 'admin-login.html'));
});
app.get('/admin-dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin-private', 'admin.html'));
});

// ─── Admin: Products ──────────────────────────────────────────────────────────
app.post('/api/admin/add-product', adminAuth, async (req, res) => {
    const { title, image, price, desc } = req.body;
    if (!title || !image || !price || !desc)
        return res.status(400).json({ message: 'All fields are required' });
    if (isNaN(price) || Number(price) <= 0)
        return res.status(400).json({ message: 'Price must be a valid number' });
    try {
        await db.execute("INSERT INTO products (ProductName, ImageURL, Price, Description) VALUES (?, ?, ?, ?)",
            [title, image, Number(price), desc]);
        res.status(200).json({ message: 'Product added successfully!' });
    } catch (err) {
        console.error('DB Error (add-product):', err);
        res.status(500).json({ message: 'Database error' });
    }
});

app.delete('/api/admin/delete-product/:id', adminAuth, async (req, res) => {
    try {
        await db.execute("DELETE FROM products WHERE ProductID = ?", [req.params.id]);
        res.json({ message: 'Product deleted successfully!' });
    } catch (err) {
        console.error('DB Error (delete-product):', err);
        res.status(500).json({ message: 'Database error' });
    }
});

// ─── Admin: Users ─────────────────────────────────────────────────────────────
app.get('/api/admin/get-users', adminAuth, async (req, res) => {
    try {
        const [results] = await db.execute("SELECT UserID, Name, Email, Contact FROM users");
        res.json(results);
    } catch (err) {
        console.error('DB Error (get-users):', err);
        res.status(500).json({ message: 'Database error' });
    }
});

app.post('/api/admin/add-user', adminAuth, async (req, res) => {
    const { name, email, contact } = req.body;
    if (!name || !email || !contact)
        return res.status(400).json({ message: 'Name, email and contact are required' });
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email))
        return res.status(400).json({ message: 'Please enter a valid email address' });
    try {
        await db.execute("INSERT INTO users (Name, Email, Contact) VALUES (?, ?, ?)", [name, email, contact]);
        res.status(200).json({ message: 'User added successfully!' });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY')
            return res.status(409).json({ message: 'This email is already registered' });
        console.error('DB Error (add-user):', err);
        res.status(500).json({ message: 'Database error' });
    }
});

app.put('/api/admin/update-user/:id', adminAuth, async (req, res) => {
    const { name, email, contact } = req.body;
    if (!name || !email)
        return res.status(400).json({ message: 'Name and email are required' });
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email))
        return res.status(400).json({ message: 'Please enter a valid email address' });
    try {
        const [result] = await db.execute(
            "UPDATE users SET Name = ?, Email = ?, Contact = ? WHERE UserID = ?",
            [name, email, contact || null, req.params.id]
        );
        if (result.affectedRows === 0)
            return res.status(404).json({ message: 'User not found' });
        res.json({ message: 'User updated successfully!' });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY')
            return res.status(409).json({ message: 'This email is already registered to another user' });
        console.error('DB Error (update-user):', err);
        res.status(500).json({ message: 'Database error' });
    }
});

app.delete('/api/admin/delete-user/:id', adminAuth, async (req, res) => {
    try {
        // Remove the user's feedback first to avoid orphaned records / FK conflicts
        await db.execute("DELETE FROM feedback WHERE UserID = ?", [req.params.id]);
        const [result] = await db.execute("DELETE FROM users WHERE UserID = ?", [req.params.id]);
        if (result.affectedRows === 0)
            return res.status(404).json({ message: 'User not found' });
        res.json({ message: 'User deleted successfully!' });
    } catch (err) {
        console.error('DB Error (delete-user):', err);
        res.status(500).json({ message: 'Database error' });
    }
});

// ─── Orders: Place Order ──────────────────────────────────────────────────────
app.post('/api/orders/place', async (req, res) => {
    const { userId, items, customerName, phone, city, address, payment } = req.body;
    if (!items || items.length === 0)
        return res.status(400).json({ message: 'Cart is empty' });
    if (!customerName || !phone || !city || !address)
        return res.status(400).json({ message: 'Delivery details are required' });
    try {
        for (const item of items) {
            const totalPrice = item.price * item.quantity;
            await db.execute(
                "INSERT INTO orders (UserID, ProductName, Quantity, TotalPrice, CustomerName, Phone, City, Address, Payment) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
                [userId || null, item.name, item.quantity, totalPrice, customerName, phone, city, address, payment || 'cod']
            );
        }
        res.status(200).json({ message: 'Order placed successfully!' });
    } catch (err) {
        console.error('DB Error (place-order):', err);
        res.status(500).json({ message: 'Database error' });
    }
});

// ─── Admin: Orders ────────────────────────────────────────────────────────────
app.get('/api/admin/orders', adminAuth, async (req, res) => {
    try {
        const [results] = await db.execute(
            "SELECT * FROM orders ORDER BY OrderDate DESC"
        );
        res.json(results);
    } catch (err) {
        console.error('DB Error (get-orders):', err);
        res.status(500).json({ message: 'Database error' });
    }
});

// ─── Admin: Feedback ─────────────────────────────────────────────────────────
app.get('/api/admin/feedback', adminAuth, async (req, res) => {
    try {
        const [results] = await db.execute(`
            SELECT f.FeedbackID, f.Rating, f.ReviewText, f.Sentiment, f.ProductID,
                   p.ProductName, u.Name as UserName
            FROM feedback f
            LEFT JOIN products p ON f.ProductID = p.ProductID
            LEFT JOIN users u ON f.UserID = u.UserID
            ORDER BY f.FeedbackID DESC
        `);
        res.json(results);
    } catch (err) {
        console.error('DB Error (get-feedback):', err);
        res.status(500).json({ message: 'Database error' });
    }
});

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/', (req, res) => res.send('Server is running!'));

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

app.use((err, req, res, next) => {
    console.error('Unexpected Error:', err);
    res.status(500).json({ message: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
