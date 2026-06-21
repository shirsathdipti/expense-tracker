const Transaction = require('../models/Transaction');

// Get All Transactions
exports.getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user._id })
      .sort({ date: -1 });

    // Calculate totals
    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((acc, t) => acc + t.amount, 0);

    const expense = transactions
      .filter(t => t.type === 'expense')
      .reduce((acc, t) => acc + t.amount, 0);

    const balance = income - expense;

    res.json({
      success: true,
      count: transactions.length,
      balance,
      income,
      expense,
      transactions
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Add Transaction
exports.addTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.create({
      ...req.body,
      user: req.user._id
    });
    res.status(201).json({ success: true, transaction });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete Transaction
exports.deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    if (transaction.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await transaction.deleteOne();
    res.json({ success: true, message: 'Transaction deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Summary by Category
exports.getSummary = async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user._id });

    const summary = {};
    transactions.forEach(t => {
      if (!summary[t.category]) {
        summary[t.category] = { income: 0, expense: 0 };
      }
      if (t.type === 'income') {
        summary[t.category].income += t.amount;
      } else {
        summary[t.category].expense += t.amount;
      }
    });

    res.json({ success: true, summary });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};