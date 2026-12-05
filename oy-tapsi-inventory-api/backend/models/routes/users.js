const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const User = require("../User");

function formatUser(user) {
  return {
    _id: user._id,
    id: user._id,
    fullName: user.fullName,
    username: user.username,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };
}

// READ all users (GET /api/users)
router.get("/", async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: 1 });
    const formatted = users.map(formatUser);
    return res.status(200).json({
      count: formatted.length,
      data: formatted
    });
  } catch (err) {
    console.error("GET /api/users error:", err);
    return res.status(500).json({ error: "Failed to retrieve users." });
  }
});

// READ single user by ID (GET /api/users/:id)
router.get("/:id", async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ error: "Invalid user ID format." });
  }

  try {
    const user = await User.findById(id).select("-password");
    if (!user) {
      return res.status(404).json({ error: `User with ID ${id} not found.` });
    }
    return res.status(200).json({ data: formatUser(user) });
  } catch (err) {
    console.error("GET /api/users/:id error:", err);
    return res.status(500).json({ error: "Failed to retrieve user." });
  }
});

// CREATE user (POST /api/users)
router.post("/", async (req, res) => {
  try {
    const body = req.body || {};
    const fullName = String(body.fullName || body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const rawUsername = body.username || (email.includes("@") ? email.split("@")[0] : email);
    const username = String(rawUsername || "").trim().toLowerCase();
    const password = String(body.password || "");
    const role = body.role === "admin" ? "admin" : "staff";

    if (!fullName || !email || !username || !password) {
      return res.status(400).json({
        error: "Validation failed",
        message: "fullName, email, username, and password are required."
      });
    }

    const existing = await User.findOne({ $or: [{ email }, { username }] });
    if (existing) {
      return res.status(409).json({
        error: "Conflict",
        message: "An account with that email or username already exists."
      });
    }

    const user = await User.create({
      fullName,
      username,
      email,
      password,
      role
    });

    return res.status(201).json({
      message: "User created successfully.",
      data: formatUser(user)
    });
  } catch (err) {
    if (err.name === "ValidationError") {
      const details = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({
        error: "Validation failed",
        message: details[0] || "Invalid user input.",
        details
      });
    }
    if (err.code === 11000) {
      return res.status(409).json({
        error: "Conflict",
        message: "Email or username is already registered."
      });
    }
    console.error("POST /api/users error:", err);
    return res.status(500).json({ error: "Failed to create user." });
  }
});

// UPDATE user by ID (PUT /api/users/:id) — uses .save() so pre("save") hashes password changes
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ error: "Invalid user ID format." });
  }

  try {
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ error: `User with ID ${id} not found.` });
    }

    const body = req.body || {};
    if (typeof body.fullName === "string" || typeof body.name === "string") {
      user.fullName = String(body.fullName ?? body.name).trim();
    }
    if (typeof body.username === "string" && body.username.trim()) {
      user.username = body.username.trim().toLowerCase();
    }
    if (typeof body.email === "string" && body.email.trim()) {
      user.email = body.email.trim().toLowerCase();
    }
    if (typeof body.role === "string" && body.role.trim()) {
      user.role = body.role.trim().toLowerCase() === "admin" ? "admin" : "staff";
    }
    if (typeof body.password === "string" && body.password.trim().length > 0) {
      user.password = body.password;
    }

    await user.save();

    return res.status(200).json({
      message: "User updated successfully.",
      data: formatUser(user)
    });
  } catch (err) {
    if (err.name === "ValidationError") {
      const details = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({
        error: "Validation failed",
        message: details[0] || "Invalid user update input.",
        details
      });
    }
    if (err.code === 11000) {
      return res.status(409).json({
        error: "Conflict",
        message: "Email or username is already in use by another account."
      });
    }
    console.error("PUT /api/users/:id error:", err);
    return res.status(500).json({ error: "Failed to update user." });
  }
});

// DELETE user by ID (DELETE /api/users/:id)
router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ error: "Invalid user ID format." });
  }

  try {
    const deleted = await User.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ error: `User with ID ${id} not found.` });
    }
    return res.status(200).json({
      message: "User deleted successfully.",
      data: { id: deleted._id }
    });
  } catch (err) {
    console.error("DELETE /api/users/:id error:", err);
    return res.status(500).json({ error: "Failed to delete user." });
  }
});

module.exports = router;