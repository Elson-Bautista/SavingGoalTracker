const axios = require('axios');
const DB_URL = 'http://localhost:3001';

const GoalModel = {
  findByUserId: async (userId) => {
    const res = await axios.get(`${DB_URL}/savingGoals?userId=${Number(userId)}`);
    return res.data;
  },
  findById: async (id) => {
    try {
      const res = await axios.get(`${DB_URL}/savingGoals/${id}`);
      return res.data;
    } catch (err) {
      if (err.response && err.response.status === 404) return null;
      throw err;
    }
  },
  create: async (goalData) => {
    const res = await axios.post(`${DB_URL}/savingGoals`, goalData);
    return res.data;
  },
  update: async (id, goalData) => {
    const { id: _removed, ...data } = goalData;
    const res = await axios.patch(`${DB_URL}/savingGoals/${id}`, data);
    return res.data;
  },
  delete: async (id) => {
    await axios.delete(`${DB_URL}/savingGoals/${id}`);
    return true;
  }
};

module.exports = GoalModel;
