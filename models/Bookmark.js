const { Schema, model } = require("mongoose");

const bookmarkSchema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },

  url: {
    type: String,
    required: true,
    trim: true,
  },

  description: {
    type: String,
    trim: true,
  },

  // Stores the _id of the user who owns this bookmark
  user: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Bookmark = model("Bookmark", bookmarkSchema);

module.exports = Bookmark;