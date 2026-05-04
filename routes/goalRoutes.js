const express = require('express');
const router = express.Router();
const GoalController = require('../controllers/goalController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.get('/', GoalController.getGoals);
router.post('/', GoalController.createGoal);
router.put('/:id', GoalController.updateGoal);
router.delete('/:id', GoalController.deleteGoal);
router.post('/:id/deposit', GoalController.deposit);
router.get('/:id/transactions', GoalController.getTransactions);

module.exports = router;
