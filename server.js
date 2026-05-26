// Dependency imports
const express = require('express');
const path = require('path');
require('dotenv').config();
const db = require('./config/connection');
const userRoutes = require('./routes/userRoutes');
const authRoutes = require('./routes/authRoutes');
const app = express();
const PORT = process.env.PORT || 3001;
const passport = require('passport');
require('./config/passport');
const bookmarkRoutes = require('./routes/bookmarkRoutes');

 
// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(passport.initialize());
app.use('/api/users', userRoutes);
app.use('/api/users/auth', authRoutes);
app.use('/api/bookmarks', bookmarkRoutes);

 
// Start the server once the database connection is open
db.once('open', () => {
  app.listen(PORT, () => console.log(`🌍 Now listening on localhost:${PORT}`));
});