const axios = require('axios');
const DB_URL = 'http://localhost:3001';

const UserModel = {
  findByEmail: async (email) => {
    const res = await axios.get(`${DB_URL}/users?email=${encodeURIComponent(email)}`);
    return res.data[0] || null;
  },
  findById: async (id) => {
    try {
      const res = await axios.get(`${DB_URL}/users/${id}`);
      return res.data;
    } catch (err) {
      if (err.response && err.response.status === 404) return null;
      throw err;
    }
  },
  create: async (userData) => {
    const res = await axios.post(`${DB_URL}/users`, userData);
    return res.data;
  }
};

module.exports = UserModel;
