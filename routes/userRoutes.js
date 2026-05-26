// Dependency imports
const express = require("express");
const User = require("../models/User");
const { signToken } = require("../utils/auth");

const router = express.Router();

// POST /api/users/register
router.post("/register", async (req, res) => {
  console.log("Received registration request with data:", req.body);

  try {
    const { username, email, password } = req.body;

    // Validate required fields for local registration
    if (!username || !email || !password) {
      return res.status(400).json({
        message: "Username, email, and password are all required.",
      });
    }

    // Check if user already exists by email
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: "A user with this email already exists.",
      });
    }

    // Create new local user
    // Password should be hashed by the pre-save hook in User.js
    const newUser = await User.create({
      username,
      email,
      password,
    });

    // Sign a JWT using shared auth utility
    const token = signToken(newUser);

    // Convert to plain object and remove password before sending response
    const userResponse = newUser.toObject();
    delete userResponse.password;

    res.status(201).json({
      token,
      user: userResponse,
    });
  } catch (error) {
    console.log("REGISTER ERROR:", error);

    res.status(500).json({
      message: "Failed to register user",
      error: error.message,
    });
  }
});

// POST /api/users/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate login request body
    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required.",
      });
    }

    // Find user by email
    const user = await User.findOne({ email });

    // Generic error message protects against revealing which field is wrong
    if (!user) {
      return res.status(400).json({
        message: "Incorrect email or password.",
      });
    }

    // If this user was created through GitHub only, they may not have a password
    if (!user.password) {
      return res.status(400).json({
        message: "This account uses GitHub login. Please log in with GitHub.",
      });
    }

    // Use the model method from User.js to compare passwords
    const validPassword = await user.isCorrectPassword(password);

    if (!validPassword) {
      return res.status(400).json({
        message: "Incorrect email or password.",
      });
    }

    // Sign a JWT using shared auth utility
    const token = signToken(user);

    const userResponse = user.toObject();
    delete userResponse.password;

    res.json({
      token,
      user: userResponse,
    });
  } catch (error) {
    console.log("LOGIN ERROR:", error);

    res.status(500).json({
      message: "Login failed.",
      error: error.message,
    });
  }
});

module.exports = router;