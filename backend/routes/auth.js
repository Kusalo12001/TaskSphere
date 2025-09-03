import express from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
const router = express.Router();

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ message: "Missing fields" });
  const exists = await User.findOne({ email });
  if (exists)
    return res.status(409).json({ message: "Email already registered" });
  const user = await User.create({ name, email, password });
  const token = signToken(user._id);
  res.cookie("token", token, { httpOnly: true });
  res.json({ message: "Registered", user: { id: user._id, name, email } });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ message: "Invalid" });
  const ok = await user.comparePassword(password);
  if (!ok) return res.status(401).json({ message: "Invalid" });
  const token = signToken(user._id);
  res.cookie("token", token, { httpOnly: true });
  res.json({
    message: "Logged in",
    user: { id: user._id, name: user.name, email },
  });
});

router.get("/me", async (req, res) => {
  try {
    const token = req.cookies?.token;
    if (!token) return res.json({ user: null });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("_id name email");
    res.json({ user });
  } catch {
    res.json({ user: null });
  }
});

router.post("/logout", (req, res) => {
  res.clearCookie("token");
  res.json({ message: "Logged out" });
});

export default router;
