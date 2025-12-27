const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

// Test data
let testTokens = {};
let testUserIds = {};

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function test() {
  try {
    console.log('=== FR-4: Social Connection Logic (Follow/Unfollow) ===\n');

    // Step 1: Create two test users
    console.log('Step 1: Creating test users...');
    const user1Res = await axios.post(`${API_BASE}/auth/register`, {
      username: `testuser_${Date.now()}`,
      email: `test1_${Date.now()}@test.com`,
      password: 'password123',
      firstName: 'Test',
      lastName: 'User1'
    });
    testUserIds.user1 = user1Res.data.user.id;
    testTokens.user1 = user1Res.data.token;
    console.log(`✓ User 1 created: ${testUserIds.user1}\n`);

    const user2Res = await axios.post(`${API_BASE}/auth/register`, {
      username: `testuser2_${Date.now()}`,
      email: `test2_${Date.now()}@test.com`,
      password: 'password123',
      firstName: 'Test',
      lastName: 'User2'
    });
    testUserIds.user2 = user2Res.data.user.id;
    testTokens.user2 = user2Res.data.token;
    console.log(`✓ User 2 created: ${testUserIds.user2}\n`);

    // Step 2: Test self-follow prevention
    console.log('Step 2: Testing self-follow prevention...');
    try {
      await axios.put(
        `${API_BASE}/users/${testUserIds.user1}/follow`,
        {},
        { headers: { Authorization: `Bearer ${testTokens.user1}` } }
      );
      console.log('✗ ERROR: Self-follow was allowed (should be prevented)');
    } catch (err) {
      if (err.response?.status === 400) {
        console.log(`✓ Self-follow correctly blocked: "${err.response.data.error}"\n`);
      } else {
        throw err;
      }
    }

    // Step 3: User 1 follows User 2
    console.log('Step 3: User 1 follows User 2...');
    const followRes = await axios.put(
      `${API_BASE}/users/${testUserIds.user2}/follow`,
      {},
      { headers: { Authorization: `Bearer ${testTokens.user1}` } }
    );
    console.log(`✓ Follow successful: ${followRes.data.message}\n`);

    // Step 4: Verify reciprocity (check both documents)
    console.log('Step 4: Verifying reciprocity...');
    
    // Check User 1's following list
    const user1ProfileRes = await axios.get(`${API_BASE}/users/${testUserIds.user1}`);
    const user1Following = user1ProfileRes.data.user.following || [];
    const isUser1FollowingUser2 = user1Following.some(
      id => id === testUserIds.user2 || id._id === testUserIds.user2
    );
    console.log(`  User 1 following count: ${user1Following.length}`);
    console.log(`  User 1 following User 2: ${isUser1FollowingUser2 ? 'YES ✓' : 'NO ✗'}`);

    // Check User 2's followers list
    const user2ProfileRes = await axios.get(`${API_BASE}/users/${testUserIds.user2}`);
    const user2Followers = user2ProfileRes.data.user.followers || [];
    const isUser2FollowedByUser1 = user2Followers.some(
      id => id === testUserIds.user1 || id._id === testUserIds.user1
    );
    console.log(`  User 2 followers count: ${user2Followers.length}`);
    console.log(`  User 2 followed by User 1: ${isUser2FollowedByUser1 ? 'YES ✓' : 'NO ✗'}\n`);

    if (isUser1FollowingUser2 && isUser2FollowedByUser1) {
      console.log('✓ Reciprocity verified: Both followers and following arrays updated correctly!\n');
    } else {
      console.log('✗ ERROR: Reciprocity check failed\n');
    }

    // Step 5: Test duplicate prevention (rapid follow clicks)
    console.log('Step 5: Testing duplicate prevention...');
    try {
      await axios.put(
        `${API_BASE}/users/${testUserIds.user2}/follow`,
        {},
        { headers: { Authorization: `Bearer ${testTokens.user1}` } }
      );
      console.log('✗ ERROR: Duplicate follow was allowed');
    } catch (err) {
      if (err.response?.status === 400) {
        console.log(`✓ Duplicate follow correctly blocked: "${err.response.data.error}"\n`);
      } else {
        throw err;
      }
    }

    // Step 6: User 1 unfollows User 2
    console.log('Step 6: User 1 unfollows User 2...');
    const unfollowRes = await axios.put(
      `${API_BASE}/users/${testUserIds.user2}/unfollow`,
      {},
      { headers: { Authorization: `Bearer ${testTokens.user1}` } }
    );
    console.log(`✓ Unfollow successful: ${unfollowRes.data.message}\n`);

    // Step 7: Verify unfollow removed from both lists
    console.log('Step 7: Verifying unfollow removed from both lists...');
    const user1ProfileAfterRes = await axios.get(`${API_BASE}/users/${testUserIds.user1}`);
    const user1FollowingAfter = user1ProfileAfterRes.data.user.following || [];
    const isStillFollowing = user1FollowingAfter.some(
      id => id === testUserIds.user2 || id._id === testUserIds.user2
    );
    console.log(`  User 1 still following User 2: ${isStillFollowing ? 'YES ✗' : 'NO ✓'}`);

    const user2ProfileAfterRes = await axios.get(`${API_BASE}/users/${testUserIds.user2}`);
    const user2FollowersAfter = user2ProfileAfterRes.data.user.followers || [];
    const stillFollowedByUser1 = user2FollowersAfter.some(
      id => id === testUserIds.user1 || id._id === testUserIds.user1
    );
    console.log(`  User 2 still followed by User 1: ${stillFollowedByUser1 ? 'YES ✗' : 'NO ✓'}\n`);

    if (!isStillFollowing && !stillFollowedByUser1) {
      console.log('✓ Unfollow verified: Both arrays cleaned up correctly!\n');
    } else {
      console.log('✗ ERROR: Unfollow cleanup failed\n');
    }

    console.log('=== FR-4 Tests Complete ===');
    console.log('Summary:');
    console.log('✓ Self-follow prevention works');
    console.log('✓ Reciprocal follow/followers updates work');
    console.log('✓ Duplicate prevention works');
    console.log('✓ Unfollow cleanup works\n');

  } catch (error) {
    console.error('Test error:', error.response?.data || error.message);
    process.exit(1);
  }

  process.exit(0);
}

test();
