// models/User.js
const { Schema, model } = require("mongoose");
const bcrypt = require("bcrypt");

// Define User schema with optional fields for local and GitHub authentication
const userSchema = new Schema({
  username: {
    type: String,
    trim: true,
  },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: [/.+@.+\..+/, "Please enter a valid email address"],
  },

  // Password NOT required because GitHub users may not have one
  password: {
    type: String,
    minlength: 8,
  },

  // GitHub ID NOT required because local users may not have one
  githubId: {
    type: String,
    unique: true,
    sparse: true,
  },
});

// Hash password before saving, but only if a password exists
userSchema.pre("save", async function (next) {
  if (!this.isModified("password") || !this.password) {
    return next();
  }

  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Compare password for local login
userSchema.methods.isCorrectPassword = async function (password) {
  // If user signed up through GitHub only, they may not have a password
  if (!this.password) {
    return false;
  }

  return bcrypt.compare(password, this.password);
};

const User = model("User", userSchema);

module.exports = User;