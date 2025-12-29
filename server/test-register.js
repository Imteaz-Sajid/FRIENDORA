const http = require('http');

const testData = JSON.stringify({
  username: 'testuser123',
  email: 'test@example.com',
  password: 'password123',
  firstName: 'Test',
  lastName: 'User'
});

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/auth/register',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': testData.length
  }
};

console.log('📝 Testing Registration Endpoint...\n');
console.log('Request Data:', JSON.parse(testData));

const req = http.request(options, (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    console.log('\n✅ Response Status:', res.statusCode);
    console.log('Response Headers:', res.headers);
    console.log('Response Body:', data);
    process.exit(0);
  });
});

req.on('error', (e) => {
  console.error('❌ Request Error:', e.message);
  process.exit(1);
});

req.write(testData);
req.end();
