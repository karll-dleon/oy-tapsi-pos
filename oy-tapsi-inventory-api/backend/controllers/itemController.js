const mongoose = require("mongoose");
const Item = require("../models/Item");

function isValidId(id) {
  return mongoose.isValidObjectId(id);
}

exports.getAllItems = async (req, res) => {
  try {
    const category = req.query.category ? String(req.query.category).trim() : "";
    const filter = category
      ? { category: new RegExp(`^${category.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") }
      : {};

    const items = await Item.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({
      count: items.length,
      data: items
    });
  } catch (err) {
    console.error("getAllItems error:", err);
    return res.status(500).json({ error: "Failed to retrieve inventory items." });
  }
};

exports.getItemById = async (req, res) => {
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(400).json({ error: "Invalid item ID format." });
  }

  try {
    const item = await Item.findById(id);
    if (!item) {
      return res.status(404).json({ error: `Item with ID ${id} not found.` });
    }
    return res.status(200).json({ data: item });
  } catch (err) {
    console.error("getItemById error:", err);
    return res.status(500).json({ error: "Failed to retrieve inventory item." });
  }
};

exports.createItem = async (req, res) => {
  try {
    const body = req.body || {};
    const priceNum = Number(body.price);
    const stockNum = Number(body.stock);

    if (!Number.isFinite(priceNum) || priceNum < 0) {
      return res.status(400).json({ error: "price must be a valid non-negative number." });
    }
    if (!Number.isInteger(stockNum) || stockNum < 0) {
      return res.status(400).json({ error: "stock must be a valid non-negative whole number." });
    }

    const created = await Item.create({
      sku: String(body.sku || "").trim().toUpperCase(),
      name: String(body.name || "").trim(),
      category: String(body.category || "").trim(),
      price: priceNum,
      stock: stockNum
    });

    return res.status(201).json({
      message: "Inventory item created successfully.",
      data: created
    });
  } catch (err) {
    if (err.name === "ValidationError") {
      const details = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ error: "Validation failed", details });
    }
    if (err.code === 11000) {
      return res.status(409).json({ error: "An item with that SKU already exists." });
    }
    console.error("createItem error:", err);
    return res.status(500).json({ error: "Failed to create inventory item." });
  }
};

exports.updateItem = async (req, res) => {
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(400).json({ error: "Invalid item ID format." });
  }

  try {
    const body = req.body || {};
    const updates = {};

    if (body.sku !== undefined) updates.sku = String(body.sku).trim().toUpperCase();
    if (body.name !== undefined) updates.name = String(body.name).trim();
    if (body.category !== undefined) updates.category = String(body.category).trim();
    if (body.price !== undefined) {
      const priceNum = Number(body.price);
      if (!Number.isFinite(priceNum) || priceNum < 0) {
        return res.status(400).json({ error: "price must be a valid non-negative number." });
      }
      updates.price = priceNum;
    }
    if (body.stock !== undefined) {
      const stockNum = Number(body.stock);
      if (!Number.isInteger(stockNum) || stockNum < 0) {
        return res.status(400).json({ error: "stock must be a valid non-negative whole number." });
      }
      updates.stock = stockNum;
    }

    const updated = await Item.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true
    });

    if (!updated) {
      return res.status(404).json({ error: `Item with ID ${id} not found.` });
    }

    return res.status(200).json({
      message: "Inventory item updated successfully.",
      data: updated
    });
  } catch (err) {
    if (err.name === "ValidationError") {
      const details = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ error: "Validation failed", details });
    }
    if (err.code === 11000) {
      return res.status(409).json({ error: "An item with that SKU already exists." });
    }
    console.error("updateItem error:", err);
    return res.status(500).json({ error: "Failed to update inventory item." });
  }
};

exports.deleteItem = async (req, res) => {
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(400).json({ error: "Invalid item ID format." });
  }

  try {
    const deleted = await Item.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ error: `Item with ID ${id} not found.` });
    }

    return res.status(200).json({
      message: "Inventory item deleted successfully.",
      data: deleted
    });
  } catch (err) {
    console.error("deleteItem error:", err);
    return res.status(500).json({ error: "Failed to delete inventory item." });
  }
};