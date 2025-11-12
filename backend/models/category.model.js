const {default:mongoose} = require('mongoose');

const CategorySchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
    image: {
    url: { type: String, },
    public_id: { type: String, }
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

const CategoryModel = mongoose.model('Category', CategorySchema);
module.exports = CategoryModel;
