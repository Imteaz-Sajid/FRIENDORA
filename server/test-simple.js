const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

async function test() {
  try {
    console.log('Testing basic registration...');
    
    const res = await axios.post(`${API_BASE}/auth/register`, {
      username: `test_${Date.now()}`,
      email: `test_${Date.now()}@test.com`,
      password: 'password123',
      firstName: 'Test',
      lastName: 'User'
    });
    
    console.log('Success:', res.data.user.username);
  } catch (error) {
    console.error('Error:', error.message);
    if (error.response?.data) {
      console.error('Response:', error.response.data);
    }
    if (error.code) {
      console.error('Code:', error.code);
    }
  }
}

test();
