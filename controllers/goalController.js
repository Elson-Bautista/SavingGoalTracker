const GoalModel = require('../models/goalModel');
const TransactionModel = require('../models/transactionModel');

const GoalController = {
  getGoals: async (req, res) => {
    try {
      const goals = await GoalModel.findByUserId(req.user.id);
      res.json(goals);
    } catch (err) {
      res.status(500).json({ message: 'Server error', error: err.message });
    }
  },

  createGoal: async (req, res) => {
    try {
      const { title, targetAmount, deadline, description } = req.body;
      if (!title || !targetAmount || !deadline)
        return res.status(400).json({ message: 'Title, target amount, and deadline are required' });
      if (isNaN(targetAmount) || Number(targetAmount) <= 0)
        return res.status(400).json({ message: 'Target amount must be a positive number' });

      const goal = await GoalModel.create({
        userId: Number(req.user.id),
        title,
        description: description || '',
        targetAmount: Number(targetAmount),
        savedAmount: 0,
        deadline,
        status: 'active',
        createdAt: new Date().toISOString()
      });
      res.status(201).json(goal);
    } catch (err) {
      res.status(500).json({ message: 'Server error', error: err.message });
    }
  },

  updateGoal: async (req, res) => {
    try {
      const { id } = req.params;
      const existing = await GoalModel.findById(id);
      if (!existing) return res.status(404).json({ message: 'Goal not found' });
      if (String(existing.userId) !== String(req.user.id)) return res.status(403).json({ message: 'Forbidden' });

      const { title, targetAmount, deadline, description } = req.body;
      if (!title || !targetAmount || !deadline)
        return res.status(400).json({ message: 'Title, target amount, and deadline are required' });

      const updated = await GoalModel.update(id, {
        ...existing,
        title,
        description: description || '',
        targetAmount: Number(targetAmount),
        deadline,
        status: existing.savedAmount >= Number(targetAmount) ? 'completed' : 'active'
      });
      res.json(updated);
    } catch (err) {
      res.status(500).json({ message: 'Server error', error: err.message });
    }
  },

  deleteGoal: async (req, res) => {
    try {
      const { id } = req.params;
      const existing = await GoalModel.findById(id);
      if (!existing) return res.status(404).json({ message: 'Goal not found' });
      if (String(existing.userId) !== String(req.user.id)) return res.status(403).json({ message: 'Forbidden' });

      await TransactionModel.deleteByGoalId(id);
      await GoalModel.delete(id);
      res.json({ message: 'Goal deleted successfully' });
    } catch (err) {
      res.status(500).json({ message: 'Server error', error: err.message });
    }
  },

  deposit: async (req, res) => {
    try {
      const { id } = req.params;
      const { amount, note } = req.body;
      if (!amount || isNaN(amount) || Number(amount) <= 0)
        return res.status(400).json({ message: 'Valid deposit amount is required' });

      const goal = await GoalModel.findById(id);
      if (!goal) return res.status(404).json({ message: 'Goal not found' });
      if (String(goal.userId) !== String(req.user.id)) return res.status(403).json({ message: 'Forbidden' });
      if (goal.status === 'completed') return res.status(400).json({ message: 'Goal already completed' });

      const newSaved = goal.savedAmount + Number(amount);
      const isCompleted = newSaved >= goal.targetAmount;

      const updatedGoal = await GoalModel.update(id, {
        ...goal,
        savedAmount: newSaved,
        status: isCompleted ? 'completed' : 'active'
      });

      const cleanNote = note ? String(note).trim().substring(0, 200) : '';

      await TransactionModel.create({
        goalId: Number(id),
        userId: Number(req.user.id),
        amount: Number(amount),
        note: cleanNote,
        createdAt: new Date().toISOString()
      });

      res.json({ goal: updatedGoal, completed: isCompleted });
    } catch (err) {
      console.error('DEPOSIT ERROR:', err.message);
      console.error('DEPOSIT ERROR DETAIL:', err.response ? JSON.stringify(err.response.data) : err.stack);
      res.status(500).json({ message: err.response?.data?.message || err.message });
    }
  },

  getTransactions: async (req, res) => {
    try {
      const { id } = req.params;
      const goal = await GoalModel.findById(id);
      if (!goal) return res.status(404).json({ message: 'Goal not found' });
      if (String(goal.userId) !== String(req.user.id)) return res.status(403).json({ message: 'Forbidden' });

      const transactions = await TransactionModel.findByGoalId(id);
      res.json(transactions);
    } catch (err) {
      res.status(500).json({ message: 'Server error', error: err.message });
    }
  }
};

module.exports = GoalController;
