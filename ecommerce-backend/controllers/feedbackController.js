const Feedback = require('../models/feedbackModel');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

// FIX 1: sentiment.py lives in the backend root, one level above controllers.
// The previous path '../../sentiment.py' pointed outside the project.
const SENTIMENT_SCRIPT = path.join(__dirname, '../sentiment.py');

// FIX 2: Use the virtual environment (ml_env) Python where TextBlob is installed.
// With system Python (no TextBlob), every result silently fell back to 'Neutral'.
function getPythonPath() {
    const candidates = [
        path.join(__dirname, '../ml_env/Scripts/python.exe'), // Windows venv
        path.join(__dirname, '../ml_env/bin/python'),         // Linux/Mac venv
    ];
    for (const p of candidates) {
        if (fs.existsSync(p)) return p;
    }
    return process.platform === 'win32' ? 'python' : 'python3'; // fallback
}

// Run sentiment analysis via Python
function getSentiment(text) {
    return new Promise((resolve) => {
        const py = spawn(getPythonPath(), [SENTIMENT_SCRIPT, text]);
        let result = '';

        py.stdout.on('data', (data) => { result += data.toString(); });

        // FIX 3: Log Python errors instead of silently defaulting to 'Neutral'
        py.stderr.on('data', (data) => {
            console.error('sentiment.py error:', data.toString());
        });

        py.on('close', () => {
            try {
                const parsed = JSON.parse(result);
                resolve(parsed.sentiment || 'Neutral');
            } catch {
                resolve('Neutral'); // Default to Neutral on a Python error
            }
        });

        py.on('error', (err) => {
            console.error('Python spawn error:', err.message);
            resolve('Neutral'); // Python executable not found
        });
    });
}

// Submit feedback
const addFeedback = async (req, res) => {
    const { userId, productId, reviewText, rating } = req.body;

    if (!userId || !productId || !reviewText || !rating) {
        return res.status(400).json({ message: 'All fields are required' });
    }

    if (rating < 1 || rating > 5) {
        return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    try {
        const sentiment = await getSentiment(reviewText);
        await Feedback.create(userId, productId, rating, reviewText, sentiment);
        res.status(201).json({ message: 'Review submitted successfully!', sentiment });
    } catch (error) {
        console.error('Feedback error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Get feedback for a product
const getProductFeedback = async (req, res) => {
    try {
        const results = await Feedback.getByProductId(req.params.productId);
        res.status(200).json(results);
    } catch (error) {
        console.error('Fetch feedback error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

module.exports = { addFeedback, getProductFeedback };
