import express from "express";
import Task from "../models/Task.js";
import { authRequired } from "../middleware/authMiddleware.js";
const router = express.Router();

router.post("/", authRequired, async (req, res) => {
  const { title, description, dueDate, priority, status } = req.body;
  if (!title) return res.status(400).json({ message: "Title required" });
  const task = await Task.create({
    user: req.user.id,
    title,
    description,
    dueDate: dueDate ? new Date(dueDate) : undefined,
    priority,
    status,
  });
  res.json(task);
});

router.get("/", authRequired, async (req, res) => {
  const {
    q,
    status,
    priority,
    page = 1,
    limit = 10,
    sortBy = "createdAt",
    order = "desc",
  } = req.query;
  const filter = { user: req.user.id };
  if (q) filter.title = { $regex: q, $options: "i" };
  if (status) filter.status = status;
  if (priority) filter.priority = priority;

  const skip = (Number(page) - 1) * Number(limit);
  const sort = { [sortBy]: order === "asc" ? 1 : -1 };
  const items = await Task.find(filter)
    .sort(sort)
    .skip(skip)
    .limit(Number(limit));
  res.json(items);
});

router.get("/:id", authRequired, async (req, res) => {
  const t = await Task.findOne({ _id: req.params.id, user: req.user.id });
  if (!t) return res.status(404).json({ message: "Not found" });
  res.json(t);
});

router.put("/:id", authRequired, async (req, res) => {
  const { title, description, dueDate, priority, status } = req.body;
  const update = { title, description, priority, status };
  if (dueDate !== undefined)
    update.dueDate = dueDate ? new Date(dueDate) : null;
  const t = await Task.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id },
    update,
    { new: true }
  );
  if (!t) return res.status(404).json({ message: "Not found" });
  res.json(t);
});

router.delete("/:id", authRequired, async (req, res) => {
  const t = await Task.findOneAndDelete({
    _id: req.params.id,
    user: req.user.id,
  });
  if (!t) return res.status(404).json({ message: "Not found" });
  res.json({ message: "Deleted" });
});

router.post("/:id/complete", authRequired, async (req, res) => {
  const t = await Task.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id },
    { status: "Completed" },
    { new: true }
  );
  if (!t) return res.status(404).json({ message: "Not found" });
  res.json(t);
});

export default router;
