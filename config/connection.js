const mongoose = require('mongoose');

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI);

// Store connection object
const db = mongoose.connection;

// NEW CHANGE:
// Log connection events to confirm database status
db.on('connected', () => {
    console.log('✅ MongoDB connected');
});

db.on('error', (err) => {
    console.log('❌ MongoDB connection error:', err);
});

db.on('disconnected', () => {
    console.log('⚠️ MongoDB disconnected');
});

// Export connection
module.exports = db;