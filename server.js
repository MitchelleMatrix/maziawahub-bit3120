const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const express = require('express');
const mysql = require('mysql2/promise');
require('dotenv').config();

const app = express();

app.use(express.json());

// Connect to MySQL
const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10
});

// FARMER REGISTRATION
app.post('/api/register', async (req, res) => {
    try {
        const { phone, password, farmer_id } = req.body;

        if (!phone || !password || !farmer_id) {
            return res.status(400).json({
                error: 'Phone, password and farmer ID are required'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                error: 'Password must be at least 8 characters'
            });
        }

        // Check whether the farmer exists
        const [farmers] = await db.execute(
            'SELECT FarmerNo FROM farmers WHERE FarmerNo = ?',
            [farmer_id]
        );

        if (farmers.length === 0) {
            return res.status(404).json({
                error: 'Farmer not found'
            });
        }

        // Check whether phone is already registered
        const [existing] = await db.execute(
            'SELECT id FROM users WHERE phone = ?',
            [phone]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                error: 'Phone number already registered'
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Save farmer account
        await db.execute(
            `INSERT INTO users (phone, password, role, farmer_id)
             VALUES (?, ?, 'farmer', ?)`,
            [phone, hashedPassword, farmer_id]
        );

        res.status(201).json({
            message: 'Farmer registered successfully'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: 'Registration failed'
        });
    }
});


// FARMER LOGIN
app.post('/api/login', async (req, res) => {
    try {
        const { phone, password } = req.body;

        if (!phone || !password) {
            return res.status(400).json({
                error: 'Phone and password are required'
            });
        }

        // Find user using SQL placeholder
        const [users] = await db.execute(
            'SELECT id, phone, password, role, farmer_id FROM users WHERE phone = ?',
            [phone]
        );

        if (users.length === 0) {
            return res.status(401).json({
                error: 'Wrong phone or password'
            });
        }

        const user = users[0];

        // Compare entered password with hashed password
        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                error: 'Wrong phone or password'
            });
        }

        // Create token that expires after one hour
        const token = jwt.sign(
            {
                id: user.id,
                role: user.role,
                farmer_id: user.farmer_id
            },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.json({
            message: 'Login successful',
            token: token,
            user: {
                id: user.id,
                phone: user.phone,
                role: user.role,
                farmer_id: user.farmer_id
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: 'Login failed'
        });
    }
});

// AUTHENTICATION MIDDLEWARE
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];

    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            error: 'Access denied. No token provided.'
        });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({
                error: 'Invalid or expired token.'
            });
        }

        req.user = user;
        next();
    });
}

// ROLE AUTHORIZATION MIDDLEWARE
function authorizeRole(...allowedRoles) {
    return (req, res, next) => {
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                error: 'You do not have permission to access this resource.'
            });
        }

        next();
    };
}
// PROTECTED FARMER PROFILE ROUTE
app.get('/api/profile', authenticateToken, (req, res) => {
    res.json({
        message: 'You are authenticated successfully!',
        user: req.user
    });
});

 // VIEW FARMER PAYMENTS SECURELY
app.get('/api/payments/:farmerNo', authenticateToken, async (req, res) => {
    try {
        const requestedFarmer = req.params.farmerNo;

        // Farmers can only view their own payments
        if (
            req.user.role === 'farmer' &&
            req.user.farmer_id !== requestedFarmer
        ) {
            return res.status(403).json({
                error: 'Access denied. You can only view your own payments.'
            });
        }

        // Only authorised roles can access this route
        if (!['farmer', 'clerk', 'manager'].includes(req.user.role)) {
            return res.status(403).json({
                error: 'Access denied.'
            });
        }

        const [payments] = await db.execute(
            'SELECT * FROM payments WHERE FarmerNo = ?',
            [requestedFarmer]
        );

        res.json({
            farmer_id: requestedFarmer,
            payments: payments
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: 'Failed to retrieve payments.'
        });
    }
});

// Test the database connection
async function startServer() {
    try {
        await db.query('SELECT 1');
        console.log('MySQL connected successfully!');

        const PORT = process.env.PORT || 3000;

        app.listen(PORT, () => {
            console.log(`MaziwaHub server running on port ${PORT}`);
        });

    } catch (error) {
        console.error('Database connection failed:', error.message);
    }
}

startServer();
