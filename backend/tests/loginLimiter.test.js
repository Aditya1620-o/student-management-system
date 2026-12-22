// Tests the login rate limit on a tiny separate server (no database needed),
// so it never locks the admin out of the real server.
const test = require('node:test');
const assert = require('node:assert');
const express = require('express');
const createLoginLimiter = require('../middleware/loginLimiter');

// Start a mini app whose /login says "wrong password" unless the password is "right".
function startApp() {
  const app = express();
  app.use(express.json());
  app.post('/login', createLoginLimiter({ max: 3 }), (req, res) => {
    if (req.body.password === 'right') return res.json({ token: 'ok' });
    res.status(400).json({ msg: 'Invalid credentials' });
  });
  return new Promise((resolve) => {
    const server = app.listen(0, () => resolve(server)); // port 0 = any free port
  });
}

const login = (server, password) =>
  fetch(`http://localhost:${server.address().port}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });

test('blocks an IP after too many failed logins', async () => {
  const server = await startApp();
  try {
    for (let i = 0; i < 3; i++) assert.strictEqual((await login(server, 'wrong')).status, 400);

    const blocked = await login(server, 'wrong');
    assert.strictEqual(blocked.status, 429); // 429 = Too Many Requests
    assert.match((await blocked.json()).msg, /Too many failed login attempts/);

    // Even the right password is refused until the window ends
    assert.strictEqual((await login(server, 'right')).status, 429);
  } finally {
    server.close();
  }
});

test('successful logins do not count toward the limit', async () => {
  const server = await startApp();
  try {
    for (let i = 0; i < 5; i++) assert.strictEqual((await login(server, 'right')).status, 200);
    assert.strictEqual((await login(server, 'wrong')).status, 400); // still allowed
  } finally {
    server.close();
  }
});
