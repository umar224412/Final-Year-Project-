const jwt = require('jsonwebtoken');

function adminAuth(req, res, next) {
    const authHeader = req.headers['authorization'];

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ success: false, message: 'Authentication required. Please log in first.' });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // FIX: Only allow tokens that carry the admin role.
        // Previously any logged-in user's token could access admin APIs.
        if (decoded.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Admin access required' });
        }

        next();
    } catch (err) {
        return res.status(403).json({ success: false, message: 'Session invalid or expired. Please log in again.' });
    }
}

module.exports = adminAuth;
