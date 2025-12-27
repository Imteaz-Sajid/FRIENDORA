const jwt = require('jsonwebtoken');

// Generate token
const token = jwt.sign(
  { userId: '507f1f77bcf86cd799439011' },
  'a7f3d9e2b1c4f8a6e5d3c1b9f7a4e2d8c6b3f1a9d7e5c2b8f6a4d1e9c7b5f3a'
);

console.log('Generated Token:', token);
console.log('\nFR-3 Endpoints Ready:');
console.log('- POST   /api/posts          (requires Authorization header)');
console.log('- DELETE /api/posts/:id      (requires Authorization header)');
console.log('\nExample Request:');
console.log('curl -X POST http://localhost:5000/api/posts \\');
console.log('  -H "Content-Type: application/json" \\');
console.log('  -H "Authorization: Bearer ' + token + '" \\');
console.log('  -d \'{"caption":"Test Post","imageUrl":"https://example.com/img.jpg"}\' ');
