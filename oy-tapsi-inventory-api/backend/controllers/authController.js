const mongoose = require("mongoose");
const User = require("../models/User");

exports.signup = async (req, res) => {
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

    const existing = await User.findOne({
      $or: [{ email }, { username }]
    });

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
      message: "Signup successful. User registered.",
      data: user.toSafeJSON()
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
    console.error("signup error:", err);
    return res.status(500).json({ error: "Failed to register user." });
  }
};

exports.login = async (req, res) => {
  try {
    const body = req.body || {};
    const identifier = String(
      body.email || body.username || body.identifier || body.login || ""
    )
      .trim()
      .toLowerCase();
    const password = String(body.password || "");

    if (!identifier || !password) {
      return res.status(400).json({
        error: "Validation failed",
        message: "Email/username and password are required."
      });
    }

    const user = await User.findOne({
      $or: [{ email: identifier }, { username: identifier }]
    });

    if (!user) {
      return res.status(401).json({
        error: "Unauthorized",
        message: "Invalid credentials."
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        error: "Unauthorized",
        message: "Invalid credentials."
      });
    }

    return res.status(200).json({
      message: "Login successful.",
      data: user.toSafeJSON()
    });
  } catch (err) {
    console.error("login error:", err);
    return res.status(500).json({ error: "Failed to authenticate user." });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: 1 });
    const formatted = users.map((u) => ({
      id: u._id,
      fullName: u.fullName,
      username: u.username,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt
    }));

    return res.status(200).json({
      count: formatted.length,
      data: formatted
    });
  } catch (err) {
    console.error("getAllUsers error:", err);
    return res.status(500).json({ error: "Failed to retrieve users." });
  }
};

exports.getUserById = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ error: "Invalid user ID format." });
  }

  try {
    const user = await User.findById(id).select("-password");
    if (!user) {
      return res.status(404).json({ error: `User with ID ${id} not found.` });
    }

    return res.status(200).json({
      data: {
        id: user._id,
        fullName: user.fullName,
        username: user.username,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt
      }
    });
  } catch (err) {
    console.error("getUserById error:", err);
    return res.status(500).json({ error: "Failed to retrieve user." });
  }
};