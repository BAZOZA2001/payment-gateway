require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// Transaction schema
const transactionSchema = new mongoose.Schema({
  email: String,
  amount: Number,
  status: String,
  date: { type: Date, default: Date.now }
});
const Transaction = mongoose.model('Transaction', transactionSchema);

// Mock payment endpoint
app.post('/create-payment', async (req, res) => {
  const { email, amount } = req.body;

  if (!email || !amount) {
    return res.status(400).json({ error: 'Email and amount are required' });
  }

  // Simulate payment success/failure
  const isSuccess = Math.random() > 0.1; // 90% chance success
  const status = isSuccess ? 'success' : 'failed';

  // Save transaction in DB
  const transaction = new Transaction({ email, amount, status });
  await transaction.save();

  res.json({
    status,
    message: isSuccess ? 'Payment successful!' : 'Payment failed!',
    transactionId: transaction._id, // ✅ Now includes transaction ID
    transaction
  });
});

// Get all transactions
app.get('/transactions', async (req, res) => {
  const transactions = await Transaction.find().sort({ date: -1 });
  res.json(transactions);
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
