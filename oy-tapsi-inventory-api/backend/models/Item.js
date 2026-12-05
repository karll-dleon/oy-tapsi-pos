const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema(
  {
    sku: {
      type: String,
      required: [true, "SKU is required."],
      trim: true,
      uppercase: true,
      minlength: [2, "SKU must be at least 2 characters."],
      unique: true
    },
    name: {
      type: String,
      required: [true, "Item name is required."],
      trim: true,
      minlength: [2, "Item name must be at least 2 characters."]
    },
    category: {
      type: String,
      required: [true, "Category is required."],
      trim: true,
      minlength: [2, "Category must be at least 2 characters."]
    },
    price: {
      type: Number,
      required: [true, "Price is required."],
      min: [0, "Price must be a non-negative number."]
    },
    stock: {
      type: Number,
      required: [true, "Stock is required."],
      min: [0, "Stock must be a non-negative whole number."],
      validate: {
        validator: Number.isInteger,
        message: "Stock must be a whole number."
      }
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Item", itemSchema);