import express from 'express';
import { body, validationResult } from 'express-validator';
import Product from '../models/Product.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Get all products
router.get('/', async (req, res) => {
    try {
        const { search, category, active } = req.query;
        const query = {};

        // Filter by search term
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { sku: { $regex: search, $options: 'i' } },
                { category: { $regex: search, $options: 'i' } }
            ];
        }

        // Filter by category
        if (category) {
            query.category = category;
        }

        // Filter by active status
        if (active !== undefined) {
            query.isActive = active === 'true';
        }

        const products = await Product.find(query)
            .sort({ name: 1 })
            .populate('createdBy', 'name email');

        res.json({ products });
    } catch (error) {
        console.error('Get products error:', error);
        res.status(500).json({ error: 'Failed to fetch products' });
    }
});

// Get single product
router.get('/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id)
            .populate('createdBy', 'name email');

        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }

        res.json({ product });
    } catch (error) {
        console.error('Get product error:', error);
        res.status(500).json({ error: 'Failed to fetch product' });
    }
});

// Create product
router.post('/', [
    body('name').trim().notEmpty().withMessage('Product name is required'),
    body('price').isNumeric().withMessage('Price must be a number'),
    body('category').trim().notEmpty().withMessage('Category is required'),
    body('stock').optional().isNumeric().withMessage('Stock must be a number')
], async (req, res) => {
    try {
        // Check validation errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { name, price, category, sku, description, stock, unit } = req.body;

        // Check for duplicate SKU if provided
        if (sku) {
            const existing = await Product.findOne({ sku: sku.toUpperCase() });
            if (existing) {
                return res.status(400).json({ error: 'SKU already exists' });
            }
        }

        const product = new Product({
            name,
            price,
            category,
            sku: sku?.toUpperCase(),
            description,
            stock: stock || 0,
            unit: unit || 'piece',
            createdBy: req.user._id
        });

        await product.save();

        res.status(201).json({
            message: 'Product created successfully',
            product
        });
    } catch (error) {
        console.error('Create product error:', error);
        res.status(500).json({ error: 'Failed to create product' });
    }
});

// Update product
router.put('/:id', async (req, res) => {
    try {
        const { name, price, category, sku, description, stock, unit, isActive } = req.body;

        // Check for duplicate SKU if updating
        if (sku) {
            const existing = await Product.findOne({
                sku: sku.toUpperCase(),
                _id: { $ne: req.params.id }
            });
            if (existing) {
                return res.status(400).json({ error: 'SKU already exists' });
            }
        }

        const product = await Product.findByIdAndUpdate(
            req.params.id,
            {
                ...(name && { name }),
                ...(price !== undefined && { price }),
                ...(category && { category }),
                ...(sku && { sku: sku.toUpperCase() }),
                ...(description !== undefined && { description }),
                ...(stock !== undefined && { stock }),
                ...(unit && { unit }),
                ...(isActive !== undefined && { isActive })
            },
            { new: true, runValidators: true }
        );

        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }

        res.json({
            message: 'Product updated successfully',
            product
        });
    } catch (error) {
        console.error('Update product error:', error);
        res.status(500).json({ error: 'Failed to update product' });
    }
});

// Delete product (soft delete)
router.delete('/:id', async (req, res) => {
    try {
        const product = await Product.findByIdAndUpdate(
            req.params.id,
            { isActive: false },
            { new: true }
        );

        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }

        res.json({
            message: 'Product deleted successfully',
            product
        });
    } catch (error) {
        console.error('Delete product error:', error);
        res.status(500).json({ error: 'Failed to delete product' });
    }
});

// Get product categories
router.get('/meta/categories', async (req, res) => {
    try {
        const categories = await Product.distinct('category');
        res.json({ categories });
    } catch (error) {
        console.error('Get categories error:', error);
        res.status(500).json({ error: 'Failed to fetch categories' });
    }
});

export default router;
