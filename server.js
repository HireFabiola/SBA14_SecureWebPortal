// Dependency imports
const express = require('express');
const path = require('path');
require('dotenv').config();
const db = require('./config/connection');
// const routes = require('./routes');
const app = express();
const PORT = process.env.PORT || 3001;
 

console.log("CLIENT ID:", process.env.GITHUB_CLIENT_ID);
console.log("CALLBACK:", process.env.GITHUB_CALLBACK_URL);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// app.use(routes);
 
// Start the server once the database connection is open
db.once('open', () => {
  app.listen(PORT, () => console.log(`🌍 Now listening on localhost:${PORT}`));
});