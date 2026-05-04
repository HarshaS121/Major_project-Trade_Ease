

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Import database connection
const mongoose = require('mongoose');

dotenv.config();

const app = express();

//  Middleware (order important hai)
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//  Serve static files (frontend)
app.use(express.static('public'));

// Database connection function
const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI);
        console.log(` MongoDB Connected: ${conn.connection.host}`);
        console.log(` Database: ${conn.connection.name}`);
    } catch(error) {
        console.error(` Database Error: ${error.message}`);
        // Don't exit process, just log error
    }
};

// Call database connection
connectDB();

//  User Schema (temporary - agar models/User.js nahi hai toh)
const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: String,
    balance: { type: Number, default: 100000 },
    createdAt: { type: Date, default: Date.now }
});

const User = mongoose.models.User || mongoose.model('User', userSchema);

//  Frontend route (must be BEFORE API routes)
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});


// GET - All users
app.get('/api/test/get-users', async (req, res) => {
    try {
        const users = await User.find({});
        res.json({ 
            success: true, 
            count: users.length,
            users: users 
        });
    } catch(error) {
        res.status(400).json({ 
            success: false, 
            message: error.message 
        });
    }
});

// POST - Create user
app.post('/api/test/create-user', async (req, res) => {
    try {
        const { name, email, password, phone } = req.body;
        
        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if(existingUser) {
            return res.status(400).json({ 
                success: false, 
                message: 'Email already registered!' 
            });
        }
        
        const user = await User.create({
            name: name || "Test User",
            email: email || `test${Date.now()}@example.com`,
            password: password || "123456",
            phone: phone || "9999999999"
        });
        
        res.json({ 
            success: true, 
            message: "User created successfully!",
            user: user 
        });
        
    } catch(error) {
        res.status(400).json({ 
            success: false, 
            message: error.message 
        });
    }
});

// Test route to check server status
app.get('/api/status', (req, res) => {
    res.json({ 
        status: 'ok', 
        message: 'Server is running!',
        timestamp: new Date().toISOString()
    });
});

// 404 handler for unknown routes (must be at the end)
app.use('*', (req, res) => {
    res.status(404).json({ 
        success: false, 
        message: `Route ${req.originalUrl} not found` 
    });
});

// Error handler middleware
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({ 
        success: false, 
        message: 'Internal server error',
        error: err.message 
    });
});

//  Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(` Server running on http://localhost:${PORT}`);
    console.log(` Website: http://localhost:${PORT}`);
    console.log(` API Test: http://localhost:${PORT}/api/status`);
});