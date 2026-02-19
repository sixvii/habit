const mongoose = require('mongoose');

const habitSchema = new mongoose.Schema({
  name: { type: String, required: true },
  icon: { type: String },
  colorId: { type: String },
  reminderEnabled: { type: Boolean, default: false },
  reminderTime: { type: String },
  repeatDays: { type: [Number], default: [] },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  completions: { type: [String], default: [] }, // Array of date strings (YYYY-MM-DD)
  createdAt: { type: Date, default: Date.now },
  order: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Habit', habitSchema);
