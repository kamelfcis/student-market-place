/**
 * Signup + Login. Passwords are hashed with bcrypt; login returns a JWT.
 */
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("../db");

const SALT_ROUNDS = 10;

function signToken(user) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not set");
  }
  return jwt.sign(
    { userId: user.id, email: user.email },
    secret,
    { expiresIn: "7d" }
  );
}

async function signup(req, res) {
  try {
    const { email, password, full_name, phone } = req.body;
    if (!email || !password || !full_name) {
      return res.status(400).json({
        success: false,
        message: "email, password, and full_name are required",
      });
    }

    const password_hash = await bcrypt.hash(password, SALT_ROUNDS);
    const [result] = await db.execute(
      `INSERT INTO users (email, password_hash, full_name, phone)
       VALUES (?, ?, ?, ?)`,
      [email.trim().toLowerCase(), password_hash, full_name.trim(), phone || null]
    );

    const user = {
      id: result.insertId,
      email: email.trim().toLowerCase(),
      full_name: full_name.trim(),
      phone: phone || null,
    };

    let token;
    try {
      token = signToken(user);
    } catch (e) {
      console.error(e);
      return res.status(500).json({
        success: false,
        message: "Server misconfiguration: JWT_SECRET not set",
      });
    }

    return res.status(201).json({
      success: true,
      data: { user, token },
    });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }
    console.error("signup error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "email and password are required",
      });
    }

    const [rows] = await db.execute(
      `SELECT id, email, password_hash, full_name, phone FROM users WHERE email = ?`,
      [email.trim().toLowerCase()]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const userRow = rows[0];
    const match = await bcrypt.compare(password, userRow.password_hash);
    if (!match) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const user = {
      id: userRow.id,
      email: userRow.email,
      full_name: userRow.full_name,
      phone: userRow.phone,
    };

    let token;
    try {
      token = signToken(user);
    } catch (e) {
      console.error(e);
      return res.status(500).json({
        success: false,
        message: "Server misconfiguration: JWT_SECRET not set",
      });
    }

    return res.json({
      success: true,
      data: { user, token },
    });
  } catch (err) {
    console.error("login error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}

module.exports = { signup, login };
