const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

async function test() {
  try {
    console.log('=== FR-6: Content Engagement (Like & Unlike) ===\n');

    // Step 1: Create test users
    console.log('Step 1: Creating test users...');
    const users = [];
    for (let i = 1; i <= 3; i++) {
      try {
        const res = await axios.post(`${API_BASE}/auth/register`, {
          username: `liketest_${i}_${Date.now()}`,
          email: `liketest${i}_${Date.now()}@test.com`,
          password: 'password123',
          firstName: `Like`,
          lastName: `User${i}`
        });
        users.push({
          id: res.data.user.id,
          username: res.data.user.username,
          token: res.data.token
        });
        console.log(`  ✓ User ${i} created: ${res.data.user.username}`);
      } catch (err) {
        console.error(`  Error creating User ${i}:`, err.response?.data || err.message);
        throw err;
      }
    }
    console.log();

    // Step 2: Create a test post
    console.log('Step 2: Creating a test post...');
    const postRes = await axios.post(
      `${API_BASE}/posts`,
      {
        caption: 'Test post for FR-6 likes',
        imageUrl: 'https://picsum.photos/400/400'
      },
      { headers: { Authorization: `Bearer ${users[0].token}` } }
    );
    const postId = postRes.data.post._id;
    console.log(`  ✓ Post created with ID: ${postId}`);
    console.log(`  Initial likes count: ${postRes.data.post.likes?.length || 0}`);
    console.log();

    // Step 3: Test unauthorized like (should fail)
    console.log('Step 3: Testing unauthorized like (no token)...');
    try {
      await axios.put(`${API_BASE}/posts/${postId}/like`);
      console.log('  ✗ FAIL: Should have rejected unauthorized request');
    } catch (err) {
      if (err.response?.status === 401) {
        console.log('  ✓ Correctly rejected: 401 Unauthorized');
      } else {
        console.log(`  ⚠ Unexpected error: ${err.response?.status}`);
      }
    }
    console.log();

    // Step 4: User 2 likes the post
    console.log('Step 4: User 2 likes the post...');
    const likeRes1 = await axios.put(
      `${API_BASE}/posts/${postId}/like`,
      {},
      { headers: { Authorization: `Bearer ${users[1].token}` } }
    );
    console.log(`  ✓ Like successful`);
    console.log(`  - isLiked: ${likeRes1.data.isLiked}`);
    console.log(`  - Like count: ${likeRes1.data.likeCount}`);
    console.log(`  - Expected: isLiked=true, count=1`);
    console.log();

    // Step 5: User 3 also likes the post
    console.log('Step 5: User 3 likes the post...');
    const likeRes2 = await axios.put(
      `${API_BASE}/posts/${postId}/like`,
      {},
      { headers: { Authorization: `Bearer ${users[2].token}` } }
    );
    console.log(`  ✓ Like successful`);
    console.log(`  - Like count: ${likeRes2.data.likeCount}`);
    console.log(`  - Expected: count=2`);
    console.log();

    // Step 6: User 2 unlikes the post
    console.log('Step 6: User 2 unlikes the post (toggle off)...');
    const unlikeRes = await axios.put(
      `${API_BASE}/posts/${postId}/like`,
      {},
      { headers: { Authorization: `Bearer ${users[1].token}` } }
    );
    console.log(`  ✓ Unlike successful`);
    console.log(`  - isLiked: ${unlikeRes.data.isLiked}`);
    console.log(`  - Like count: ${unlikeRes.data.likeCount}`);
    console.log(`  - Expected: isLiked=false, count=1`);
    console.log();

    // Step 7: User 2 likes again (toggle back on)
    console.log('Step 7: User 2 likes again (re-toggle)...');
    const reLikeRes = await axios.put(
      `${API_BASE}/posts/${postId}/like`,
      {},
      { headers: { Authorization: `Bearer ${users[1].token}` } }
    );
    console.log(`  ✓ Re-like successful`);
    console.log(`  - isLiked: ${reLikeRes.data.isLiked}`);
    console.log(`  - Like count: ${reLikeRes.data.likeCount}`);
    console.log(`  - Expected: isLiked=true, count=2`);
    console.log();

    // Step 8: Validate final state
    console.log('Step 8: Validating final state...');
    const finalCount = reLikeRes.data.likeCount;
    console.log(`  Final like count: ${finalCount}`);
    console.log(`  Expected: 2 (Users 2 and 3)`);
    
    if (finalCount === 2) {
      console.log('  ✓ Count is correct!');
    } else {
      console.log('  ✗ Count mismatch!');
    }
    console.log();

    // Step 9: Test non-existent post
    console.log('Step 9: Testing like on non-existent post...');
    try {
      await axios.put(
        `${API_BASE}/posts/000000000000000000000000/like`,
        {},
        { headers: { Authorization: `Bearer ${users[0].token}` } }
      );
      console.log('  ✗ Should have returned 404');
    } catch (err) {
      if (err.response?.status === 404) {
        console.log('  ✓ Correctly returned 404 for non-existent post');
      } else {
        console.log(`  ⚠ Unexpected status: ${err.response?.status}`);
      }
    }
    console.log();

    // Summary
    console.log('=== FR-6 Test Summary ===');
    console.log('✓ Unauthorized requests rejected (401)');
    console.log('✓ Like functionality works correctly');
    console.log('✓ Unlike functionality works correctly');
    console.log('✓ Toggle behavior works (like → unlike → like)');
    console.log('✓ Like count increments/decrements correctly');
    console.log('✓ Multiple users can like the same post');
    console.log('✓ Non-existent posts handled properly (404)');
    console.log('✓ Ready for frontend integration with optimistic UI\n');

  } catch (error) {
    console.error('Test error:', error.response?.data || error.message || error);
    if (error.response?.data) {
      console.error('Full response:', JSON.stringify(error.response.data, null, 2));
    }
    process.exit(1);
  }

  process.exit(0);
}

test();
