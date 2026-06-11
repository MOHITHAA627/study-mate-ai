import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import User from "../models/User.js";
import OTP from "../models/OTP.js";

const router = express.Router();

const AVATAR_COLORS = [
  "#7c3aed",
  "#0ea5e9",
  "#ec4899",
  "#f97316",
  "#10b981",
  "#f59e0b",
];

function getInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function generateAvatar(name) {
  const color =
    AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
  return { initials: getInitials(name), color };
}

function signToken(user) {
  return jwt.sign(
    { id: user._id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

function sanitizeUser(user) {
  return {
    name: user.name,
    email: user.email,
    avatar: user.avatar,
  };
}

async function verifyOTPRecord(email, code) {
  const normalizedEmail = email.toLowerCase().trim();
  const otp = await OTP.findOne({ email: normalizedEmail });

  if (!otp) {
    return { error: "OTP not found" };
  }
  if (otp.expiresAt < new Date()) {
    return { error: "OTP has expired" };
  }
  if (otp.code !== String(code)) {
    return { error: "Invalid OTP" };
  }

  return { otp };
}

function createMailTransporter() {
  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
}

router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      avatar: generateAvatar(name),
    });

    const token = signToken(user);
    return res.status(201).json({
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    return res.status(500).json({ message: "Registration failed", error: err.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid password" });
    }

    const token = signToken(user);
    return res.json({
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    return res.status(500).json({ message: "Login failed", error: err.message });
  }
});

router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email?.trim()) {
      return res.status(400).json({ message: "Email is required" });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(400).json({ message: "Email not found" });
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await OTP.deleteMany({ email: normalizedEmail });
    await OTP.create({ email: normalizedEmail, code, expiresAt });

    const transporter = createMailTransporter();
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: normalizedEmail,
      subject: "Your StudyMate AI Reset Code",
      text: `Hi ${user.name}, your reset code is: ${code}. Valid for 10 minutes.`,
    });

    return res.json({ message: "Reset code sent to your email" });
  } catch (err) {
    return res.status(500).json({ message: "Failed to send reset code", error: err.message });
  }
});

router.post("/verify-otp", async (req, res) => {
  try {
    const { email, code } = req.body;

    if (!email?.trim() || !code) {
      return res.status(400).json({ message: "Email and code are required" });
    }

    const result = await verifyOTPRecord(email, code);
    if (result.error) {
      return res.status(400).json({ message: result.error });
    }

    return res.json({ valid: true });
  } catch (err) {
    return res.status(500).json({ message: "OTP verification failed", error: err.message });
  }
});

router.post("/reset-password", async (req, res) => {
  try {
    const { email, code, password } = req.body;

    if (!email?.trim() || !code || !password) {
      return res.status(400).json({ message: "Email, code, and password are required" });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const result = await verifyOTPRecord(email, code);
    if (result.error) {
      return res.status(400).json({ message: result.error });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const hashedPassword = await bcrypt.hash(password, 10);

    await User.updateOne({ email: normalizedEmail }, { password: hashedPassword });
    await OTP.deleteOne({ email: normalizedEmail });

    return res.json({ message: "Password reset successfully" });
  } catch (err) {
    return res.status(500).json({ message: "Password reset failed", error: err.message });
  }
});

export default router;
