const express = require('express');
const router = express.Router();
const { addFeedback, getProductFeedback } = require('../controllers/feedbackController');

router.post('/', addFeedback);
router.get('/:productId', getProductFeedback);

module.exports = router;
