
const express = require('express');
const Habit = require('../models/Habit');
const router = express.Router();

// Add a completion date to a habit
router.post('/:id/completion', async (req, res) => {
  try {
    const { id } = req.params;
    const { date } = req.body;
    if (!date) return res.status(400).json({ message: 'Date is required.' });
    const habit = await Habit.findByIdAndUpdate(
      id,
      { $addToSet: { completions: date } },
      { new: true }
    );
    if (!habit) return res.status(404).json({ message: 'Habit not found.' });
    res.json({ habit });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// Remove a completion date from a habit
router.delete('/:id/completion', async (req, res) => {
  try {
    const { id } = req.params;
    const { date } = req.body;
    if (!date) return res.status(400).json({ message: 'Date is required.' });
    const habit = await Habit.findByIdAndUpdate(
      id,
      { $pull: { completions: date } },
      { new: true }
    );
    if (!habit) return res.status(404).json({ message: 'Habit not found.' });
    res.json({ habit });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// Update a habit
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const habit = await Habit.findByIdAndUpdate(id, updates, { new: true });
    if (!habit) return res.status(404).json({ message: 'Habit not found.' });
    res.json({ habit });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// Delete a habit
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const habit = await Habit.findByIdAndDelete(id);
    if (!habit) return res.status(404).json({ message: 'Habit not found.' });
    res.json({ message: 'Habit deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// Create a new habit
router.post('/', async (req, res) => {
  try {
    const { name, icon, colorId, reminderEnabled, reminderTime, repeatDays, userId } = req.body;
    if (!name || !userId) {
      return res.status(400).json({ message: 'Name and userId are required.' });
    }
    const habit = await Habit.create({
      name,
      icon,
      colorId,
      reminderEnabled,
      reminderTime,
      repeatDays,
      userId,
    });
    res.status(201).json({ habit });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// Get all habits for a user
router.get('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    // Validate userId is a valid ObjectId
    if (!userId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ message: 'Invalid userId format.' });
    }
    const habits = await Habit.find({ userId });
    res.json({ habits });
  } catch (err) {
    console.error('Error fetching habits:', err);
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
