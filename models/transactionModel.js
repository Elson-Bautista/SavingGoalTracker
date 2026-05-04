const axios = require('axios');
const DB_URL = 'http://localhost:3001';

const TransactionModel = {
  findByGoalId: async (goalId) => {
    const res = await axios.get(`${DB_URL}/transactions?goalId=${goalId}`);
    return res.data;
  },
  findByUserId: async (userId) => {
    const res = await axios.get(`${DB_URL}/transactions?userId=${Number(userId)}&_sort=createdAt&_order=desc`);
    return res.data;
  },
  create: async (txData) => {
    const res = await axios.post(`${DB_URL}/transactions`, txData);
    return res.data;
  },
  deleteByGoalId: async (goalId) => {
    const res = await axios.get(`${DB_URL}/transactions?goalId=${Number(goalId)}`);
    await Promise.all(res.data.map(tx => axios.delete(`${DB_URL}/transactions/${tx.id}`)));
    return true;
  }
};

module.exports = TransactionModel;
