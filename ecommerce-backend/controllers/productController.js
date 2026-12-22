const Product = require('../models/productModel');

const getProducts = async (req, res) => {
    try {
        const products = await Product.getAll();
        res.status(200).json(products);
    } catch (error) {
        console.error('Product fetch error:', error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

const getProductById = async (req, res) => {
    try {
        const product = await Product.getById(req.params.id);
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }
        res.status(200).json(product);
    } catch (error) {
        console.error('Product fetch error:', error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// New: get product by name (ProductName) to support frontend mapping
const getProductByName = async (req, res) => {
    try {
        const product = await Product.getByName(req.params.name);
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }
        res.status(200).json(product);
    } catch (error) {
        console.error('Product fetch error:', error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

module.exports = { getProducts, getProductById, getProductByName };

