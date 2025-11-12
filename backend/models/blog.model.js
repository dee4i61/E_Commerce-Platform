const mongoose = require('mongoose');

const BlogSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },

  description: {
    type: String,
    required: true
  },

  date: {
    type: Date,
    default: Date.now
  },
  image: {
    url: { type: String, },
    public_id: { type: String }
  },

  images:  [
    {
      url: { type: String, },
      public_id: { type: String, }
    }
  ],

  tags: [
    {
      type: String,
      trim: true
    }
  ],

  like: {
    type: Boolean,
    default: false
  },

  likesBy: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'B2c'
    }
  ],

  metaTitle: {
    type: String,
    trim: true
  },

  metaDescription: {
    type: String,
    trim: true
  },

  customUrl: {
    type: String,
    trim: true,
    unique: true
  }

}, { timestamps: true });

const BlogModel = mongoose.model('Blog', BlogSchema);
module.exports = BlogModel;
