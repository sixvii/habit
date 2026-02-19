const cors = require('cors');
app.use(cors({
  origin: [
    'https://ah-bit.web.app',
    'https://ah-bit.firebaseapp.com'
  ],
  credentials: true
}));
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');


const healthRoutes = require('./routes/health');
const authRoutes = require('./routes/auth');
const habitsRoutes = require('./routes/habits');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

app.use(cors({
  origin: [
    'https://ah-bit.web.app',
    'https://ah-bit.firebaseapp.com'
  ],
  credentials: true
}));

// Routes
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/habits', habitsRoutes);

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('MongoDB connected');
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
})
.catch((err) => {
  console.error('MongoDB connection error:', err);
});
