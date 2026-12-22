const express = require('express');
const router = express.Router();
const { getProducts, getProductById, getProductByName } = require('../controllers/productController');

router.get('/', getProducts);
router.get('/:id', getProductById);
// New: get product by name (ProductName)
router.get('/name/:name', getProductByName);


module.exports = router;
