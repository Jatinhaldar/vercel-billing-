import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Transaction from '../models/Transaction.js';

dotenv.config();

const seedData = async () => {
    try {
        // Connect to database
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/billing-system');
        console.log('✅ Connected to MongoDB');

        // Clear existing data
        await User.deleteMany({});
        await Product.deleteMany({});
        await Transaction.deleteMany({});
        console.log('🗑️  Cleared existing data');

        // Create owner user
        const owner = await User.create({
            name: 'Shop Owner',
            email: 'owner@shop.com',
            password: 'password123',
            role: 'owner',
            businessName: 'Quick Mart',
            phone: '9876543210'
        });

        // Create staff user
        const staff = await User.create({
            name: 'Staff Member',
            email: 'staff@shop.com',
            password: 'password123',
            role: 'staff',
            businessName: 'Quick Mart',
            phone: '9876543211'
        });

        console.log('✅ Created users');

        // Create sample products
        const products = await Product.insertMany([
            {
                name: 'Milk (1L)',
                price: 60,
                category: 'Dairy',
                sku: 'MILK-1L',
                stock: 50,
                unit: 'bottle',
                createdBy: owner._id
            },
            {
                name: 'Bread (White)',
                price: 40,
                category: 'Bakery',
                sku: 'BREAD-WHT',
                stock: 30,
                unit: 'loaf',
                createdBy: owner._id
            },
            {
                name: 'Rice (1kg)',
                price: 80,
                category: 'Grains',
                sku: 'RICE-1KG',
                stock: 100,
                unit: 'kg',
                createdBy: owner._id
            },
            {
                name: 'Cooking Oil (1L)',
                price: 150,
                category: 'Cooking',
                sku: 'OIL-1L',
                stock: 25,
                unit: 'bottle',
                createdBy: owner._id
            },
            {
                name: 'Sugar (1kg)',
                price: 45,
                category: 'Grains',
                sku: 'SUGAR-1KG',
                stock: 40,
                unit: 'kg',
                createdBy: owner._id
            },
            {
                name: 'Tea Powder (250g)',
                price: 120,
                category: 'Beverages',
                sku: 'TEA-250G',
                stock: 35,
                unit: 'packet',
                createdBy: owner._id
            },
            {
                name: 'Salt (1kg)',
                price: 20,
                category: 'Cooking',
                sku: 'SALT-1KG',
                stock: 60,
                unit: 'kg',
                createdBy: owner._id
            },
            {
                name: 'Biscuits',
                price: 30,
                category: 'Snacks',
                sku: 'BISC-001',
                stock: 80,
                unit: 'packet',
                createdBy: owner._id
            },
            {
                name: 'Soap Bar',
                price: 35,
                category: 'Personal Care',
                sku: 'SOAP-BAR',
                stock: 45,
                unit: 'piece',
                createdBy: owner._id
            },
            {
                name: 'Toothpaste',
                price: 55,
                category: 'Personal Care',
                sku: 'TPASTE-001',
                stock: 40,
                unit: 'tube',
                createdBy: owner._id
            }
        ]);

        console.log('✅ Created products');

        // Create sample transactions
        const transactions = [];
        const today = new Date();

        for (let i = 0; i < 5; i++) {
            const transactionDate = new Date(today);
            transactionDate.setHours(today.getHours() - (i * 2));

            const selectedProducts = [
                { product: products[Math.floor(Math.random() * products.length)], qty: Math.floor(Math.random() * 3) + 1 },
                { product: products[Math.floor(Math.random() * products.length)], qty: Math.floor(Math.random() * 2) + 1 }
            ];

            const items = selectedProducts.map(sp => ({
                productId: sp.product._id,
                name: sp.product.name,
                price: sp.product.price,
                quantity: sp.qty,
                total: sp.product.price * sp.qty
            }));

            const subtotal = items.reduce((sum, item) => sum + item.total, 0);

            const transaction = {
                invoiceNumber: `INV-${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}-${String(i + 1).padStart(4, '0')}`,
                items,
                subtotal,
                tax: 0,
                discount: 0,
                total: subtotal,
                paymentMethod: ['cash', 'card', 'upi'][Math.floor(Math.random() * 3)],
                customerName: ['Rajesh Kumar', 'Priya Singh', 'Amit Patel', 'Sneha Sharma', null][i % 5],
                customerPhone: ['9876543210', '9876543211', '9876543212', null, null][i % 5],
                createdBy: i % 2 === 0 ? owner._id : staff._id,
                status: 'completed',
                createdAt: transactionDate
            };

            transactions.push(transaction);
        }

        await Transaction.insertMany(transactions);
        console.log('✅ Created sample transactions');

        console.log('\n📊 Sample Data Summary:');
        console.log(`   Users: 2 (1 owner, 1 staff)`);
        console.log(`   Products: ${products.length}`);
        console.log(`   Transactions: ${transactions.length}`);
        console.log('\n🔑 Login Credentials:');
        console.log('   Owner: owner@shop.com / password123');
        console.log('   Staff: staff@shop.com / password123');

        process.exit(0);
    } catch (error) {
        console.error('❌ Seed error:', error);
        process.exit(1);
    }
};

seedData();
