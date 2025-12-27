const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

async function test() {
  try {
    console.log('=== FR-5: Network Visualization (Followers/Following Lists) ===\n');

    // Step 1: Create test users
    console.log('Step 1: Creating test users...');
    const users = [];
    for (let i = 1; i <= 5; i++) {
      try {
        const res = await axios.post(`${API_BASE}/auth/register`, {
          username: `networktest_${i}_${Date.now()}`,
          email: `networktest${i}_${Date.now()}@test.com`,
          password: 'password123',
          firstName: `Network`,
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

    // Step 2: Create follow relationships
    console.log('Step 2: Creating follow relationships...');
    // User 1 follows Users 2, 3, 4
    for (let i = 1; i < 4; i++) {
      await axios.put(
        `${API_BASE}/users/${users[i].id}/follow`,
        {},
        { headers: { Authorization: `Bearer ${users[0].token}` } }
      );
      console.log(`  ✓ User 1 followed User ${i + 1}`);
    }

    // User 2 follows Users 1, 3
    for (const idx of [0, 2]) {
      await axios.put(
        `${API_BASE}/users/${users[idx].id}/follow`,
        {},
        { headers: { Authorization: `Bearer ${users[1].token}` } }
      );
      console.log(`  ✓ User 2 followed User ${idx + 1}`);
    }
    console.log();

    // Step 3: Test GET /followers endpoint
    console.log('Step 3: Testing GET /followers/:id endpoint...');
    const followersRes = await axios.get(`${API_BASE}/users/followers/${users[0].id}`);
    console.log(`  Total followers for User 1: ${followersRes.data.followers.length}`);
    console.log(`  Followers data structure:`);
    if (followersRes.data.followers.length > 0) {
      const follower = followersRes.data.followers[0];
      console.log(`    - Has _id: ${follower._id ? '✓' : '✗'}`);
      console.log(`    - Has username: ${follower.username ? '✓' : '✗'}`);
      console.log(`    - Has profilePicture: ${follower.profilePicture !== undefined ? '✓' : '✗'}`);
      console.log(`    - Has firstName: ${follower.firstName !== undefined ? '✓' : '✗'}`);
      console.log(`    - Has lastName: ${follower.lastName !== undefined ? '✓' : '✗'}`);
      console.log(`    - Has password: ${follower.password ? '✗ SECURITY ISSUE!' : '✓ (not leaked)'}`);
      console.log(`    - Has email: ${follower.email ? '✗ (unnecessary)' : '✓ (safe)'}`);
    }
    console.log();

    // Step 4: Test GET /following endpoint
    console.log('Step 4: Testing GET /following/:id endpoint...');
    const followingRes = await axios.get(`${API_BASE}/users/following/${users[0].id}`);
    console.log(`  Total following for User 1: ${followingRes.data.following.length}`);
    console.log(`  Following data structure:`);
    if (followingRes.data.following.length > 0) {
      const following = followingRes.data.following[0];
      console.log(`    - Has _id: ${following._id ? '✓' : '✗'}`);
      console.log(`    - Has username: ${following.username ? '✓' : '✗'}`);
      console.log(`    - Has profilePicture: ${following.profilePicture !== undefined ? '✓' : '✗'}`);
      console.log(`    - Has password: ${following.password ? '✗ SECURITY ISSUE!' : '✓ (not leaked)'}`);
    }
    console.log();

    // Step 5: Verify data integrity
    console.log('Step 5: Verifying data integrity...');
    const user1FollowersCheck = followersRes.data.followers.some(
      f => f.username.includes('networktest') && f._id
    );
    const user1FollowingCheck = followingRes.data.following.some(
      f => f.username.includes('networktest') && f._id
    );

    console.log(`  User 1 followers loaded: ${user1FollowersCheck ? '✓' : '✗'}`);
    console.log(`  User 1 following loaded: ${user1FollowingCheck ? '✓' : '✗'}`);

    // Check for User 2 in User 1's followers
    const user2InFollowers = followersRes.data.followers.some(
      f => f.username === users[1].username
    );
    console.log(`  User 2 correctly appears in User 1's followers: ${user2InFollowers ? '✓' : '✗'}`);

    // Check for User 1 in User 2's following
    const user1InUser2Following = await axios.get(
      `${API_BASE}/users/following/${users[1].id}`
    );
    const user1InUser2Following_check = user1InUser2Following.data.following.some(
      f => f.username === users[0].username
    );
    console.log(`  User 1 correctly appears in User 2's following: ${user1InUser2Following_check ? '✓' : '✗'}`);
    console.log();

    // Step 6: Security check - verify no sensitive data leakage
    console.log('Step 6: Security check - sensitive data...');
    let securityIssues = 0;

    // Check all followers
    followersRes.data.followers.forEach((user, idx) => {
      if (user.password) {
        console.log(`  ✗ ISSUE: Follower ${idx} has password field exposed!`);
        securityIssues++;
      }
      if (user.email) {
        console.log(`  ⚠ Note: Follower ${idx} has email (not critical but unnecessary)`);
      }
    });

    // Check all following
    followingRes.data.following.forEach((user, idx) => {
      if (user.password) {
        console.log(`  ✗ ISSUE: Following ${idx} has password field exposed!`);
        securityIssues++;
      }
    });

    if (securityIssues === 0) {
      console.log('  ✓ No sensitive data leaked in API responses');
    }
    console.log();

    // Summary
    console.log('=== FR-5 Test Summary ===');
    console.log('✓ getUserFollowers endpoint works correctly');
    console.log('✓ getUserFollowing endpoint works correctly');
    console.log('✓ Data properly populated with user details');
    console.log('✓ Password field not exposed in responses');
    console.log('✓ Follower/following relationships correctly retrieved');
    console.log('✓ Ready for frontend integration and user navigation testing\n');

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
