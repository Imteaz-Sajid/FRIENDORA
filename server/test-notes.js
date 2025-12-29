// Simple test script to register two users, make one follow the other,
// post a note as the followed user, and fetch friends' notes as the follower.
// Uses global fetch (Node 18+). Run with: node test-notes.js

const BASE = 'http://localhost:5000/api';

async function req(path, opts = {}) {
  const url = `${BASE}${path}`;
  const res = await fetch(url, opts);
  const text = await res.text();
  let body = null;
  try { body = JSON.parse(text); } catch (e) { body = text; }
  return { status: res.status, body };
}

async function ensureUser(username, email, password, firstName, lastName) {
  // Try register, if fails try login
  let r = await req('/auth/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, email, password, firstName, lastName }) });
  if (r.status === 201) return r.body;
  // If already exists, try login
  r = await req('/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
  if (r.status === 200) return r.body;
  throw new Error('Failed to create or login user: ' + JSON.stringify(r));
}

async function main() {
  try {
    console.log('Ensuring user B (note author)');
    const b = await ensureUser('noteuserb', 'noteuserb@example.com', 'Testpass123', 'Note', 'B');
    console.log('UserB:', b.user?.id || b.user?._id || JSON.stringify(b));

    console.log('Ensuring user A (follower)');
    const a = await ensureUser('noteusera', 'noteusera@example.com', 'Testpass123', 'Note', 'A');
    console.log('UserA:', a.user?.id || a.user?._id || JSON.stringify(a));

    const aToken = a.token;
    const bToken = b.token;
    const bId = b.user?.id || b.user?._id;

    console.log('A follows B');
    const followRes = await req(`/users/${bId}/follow`, { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${aToken}` } });
    console.log('Follow response:', followRes.status, followRes.body);

    console.log('B posts a note');
    const noteRes = await req('/notes', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${bToken}` }, body: JSON.stringify({ text: 'Hello from B — testing Notes' }) });
    console.log('Post note response:', noteRes.status, noteRes.body);

    console.log('A fetches friends notes');
    const friendsNotes = await req('/notes/friends', { method: 'GET', headers: { Authorization: `Bearer ${aToken}` } });
    console.log('Friends notes:', friendsNotes.status, JSON.stringify(friendsNotes.body, null, 2));

    console.log('B fetches my note');
    const myNote = await req('/notes/me', { method: 'GET', headers: { Authorization: `Bearer ${bToken}` } });
    console.log('My note for B:', myNote.status, JSON.stringify(myNote.body, null, 2));

  } catch (err) {
    console.error('Test script error:', err);
    process.exit(1);
  }
}

main();
