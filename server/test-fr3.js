const http = require('http');
const jwt = require('jsonwebtoken');

// Generate token
const token = jwt.sign(
  { userId: '507f1f77bcf86cd799439011' },
  'a7f3d9e2b1c4f8a6e5d3c1b9f7a4e2d8c6b3f1a9d7e5c2b8f6a4d1e9c7b5f3a'
);

console.log('JWT Token:', token);

// Test 1: Create post
const postData = JSON.stringify({
  caption: 'Test Post FR-3',
  imageUrl: 'https://example.com/test.jpg'
});

const createOptions = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/posts',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': postData.length,
    'Authorization': `Bearer ${token}`
  }
};

console.log('\n=== CREATE POST TEST ===');
const createReq = http.request(createOptions, (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    console.log('Status:', res.statusCode);
    console.log('Response:', data);
    
    // Parse response to get post ID
    if (res.statusCode === 201) {
      try {
        const result = JSON.parse(data);
        if (result.post && result.post._id) {
          const postId = result.post._id;
          console.log('Created Post ID:', postId);
          
          // Test 2: Delete post
          setTimeout(() => {
            deletePost(postId, token);
          }, 1000);
        }
      } catch (e) {
        console.error('Parse error:', e.message);
      }
    }
  });
});

createReq.on('error', (e) => {
  console.error('Create Request Error:', e.message);
});

createReq.write(postData);
createReq.end();

function deletePost(postId, token) {
  const deleteOptions = {
    hostname: 'localhost',
    port: 5000,
    path: `/api/posts/${postId}`,
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  };

  console.log('\n=== DELETE POST TEST ===');
  const deleteReq = http.request(deleteOptions, (res) => {
    let data = '';
    res.on('data', (chunk) => { data += chunk; });
    res.on('end', () => {
      console.log('Status:', res.statusCode);
      console.log('Response:', data);
      console.log('\n✅ FR-3 Smoke Test Complete!');
      process.exit(0);
    });
  });

  deleteReq.on('error', (e) => {
    console.error('Delete Request Error:', e.message);
    process.exit(1);
  });

  deleteReq.end();
}
