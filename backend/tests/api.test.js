// End-to-end API tests using Node's built-in test runner.
// 1. Start the server:  npm start
// 2. In another terminal: npm test
// Uses fake students (roll numbers 8001-8025) and deletes them at the end.
require('dotenv').config();
const test = require('node:test');
const assert = require('node:assert');

const BASE = `http://localhost:${process.env.PORT || 5000}/api`;
const TOTAL_FAKE = 25;
let token = '';
const createdIds = [];

// Small helper to call the API and return { status, data }.
async function call(method, path, body) {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: await res.json().catch(() => null) };
}

// Fake student number n (1-25). Odd numbers study Physics, even ones Chemistry.
const fakeStudent = (n) => ({
  name: `Test Student ${n}`,
  roll: 8000 + n,
  email: `test.student${n}@example.com`,
  phone: `80000000${String(n).padStart(2, '0')}`,
  age: 20,
  course: n % 2 ? 'Physics' : 'Chemistry',
});

// Always remove the fake students, even if a test fails.
test.after(async () => {
  for (const id of createdIds) await call('DELETE', `/students/${id}`);
});

test('health check works', async () => {
  const res = await call('GET', '/health');
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.data.status, 'ok');
});

test('CORS: allows localhost:3000 and blocks other websites', async () => {
  const fromApp = await fetch(BASE + '/health', { headers: { Origin: 'http://localhost:3000' } });
  assert.strictEqual(fromApp.headers.get('access-control-allow-origin'), 'http://localhost:3000');

  const fromOther = await fetch(BASE + '/health', { headers: { Origin: 'https://evil.example.com' } });
  assert.strictEqual(fromOther.headers.get('access-control-allow-origin'), null);
});

test('CORS: allows FRONTEND_URL', { skip: !process.env.FRONTEND_URL && 'FRONTEND_URL not set' }, async () => {
  const origin = process.env.FRONTEND_URL.replace(/\/$/, '');
  const res = await fetch(BASE + '/health', { headers: { Origin: origin } });
  assert.strictEqual(res.headers.get('access-control-allow-origin'), origin);
});

test('login: wrong password is rejected', async () => {
  const res = await call('POST', '/login', { email: process.env.ADMIN_EMAIL, password: 'wrong-password' });
  assert.strictEqual(res.status, 400);
});

test('login: correct password returns a token', async () => {
  const res = await call('POST', '/login', { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD });
  assert.strictEqual(res.status, 200);
  assert.ok(res.data.token);
  token = res.data.token;
});

test('students list needs a valid token', async () => {
  const saved = token;
  token = 'not-a-real-token';
  const res = await call('GET', '/students');
  token = saved;
  assert.strictEqual(res.status, 401);
});

test('add: creates 25 fake students', async () => {
  for (let n = 1; n <= TOTAL_FAKE; n++) {
    const res = await call('POST', '/students', fakeStudent(n));
    assert.strictEqual(res.status, 201, `student ${n}: ${JSON.stringify(res.data)}`);
    createdIds.push(res.data._id);
  }
});

test('add: duplicate roll number is rejected with 409', async () => {
  const res = await call('POST', '/students', { ...fakeStudent(1), email: 'other@example.com', phone: '8111111111' });
  assert.strictEqual(res.status, 409);
});

test('add: invalid data is rejected with 400', async () => {
  const res = await call('POST', '/students', { name: 'No other fields' });
  assert.strictEqual(res.status, 400);
});

test('view: gets one student by id', async () => {
  const res = await call('GET', `/students/${createdIds[0]}`);
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.data.name, 'Test Student 1');
});

test('update: changes a student', async () => {
  const res = await call('PUT', `/students/${createdIds[1]}`, { course: 'Biology', age: 22 });
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.data.course, 'Biology');
  assert.strictEqual(res.data.age, 22);
});

test('search: by name', async () => {
  const res = await call('GET', '/students?search=test student 2&limit=100');
  const names = res.data.students.map((s) => s.name);
  // "Test Student 2" also matches 20-25
  assert.deepStrictEqual(names, ['Test Student 2', 'Test Student 20', 'Test Student 21',
    'Test Student 22', 'Test Student 23', 'Test Student 24', 'Test Student 25']);
});

test('search: by exact roll number', async () => {
  const res = await call('GET', '/students?search=8005');
  assert.strictEqual(res.data.total, 1);
  assert.strictEqual(res.data.students[0].name, 'Test Student 5');
});

test('search: by course', async () => {
  const res = await call('GET', '/students?search=biology');
  assert.ok(res.data.students.some((s) => s.name === 'Test Student 2'));
  assert.ok(res.data.students.every((s) => /biology/i.test(s.course)));
});

test('pagination: 10 per page, works together with search', async () => {
  const page1 = await call('GET', '/students?search=Test Student&page=1&limit=10');
  const page3 = await call('GET', '/students?search=Test Student&page=3&limit=10');

  assert.strictEqual(page1.data.total, TOTAL_FAKE);
  assert.strictEqual(page1.data.totalPages, 3);
  assert.strictEqual(page1.data.students.length, 10);
  assert.strictEqual(page1.data.students[0].roll, 8001); // sorted by roll
  assert.strictEqual(page3.data.students.length, 5);     // 25 - 20 = 5 left
  assert.strictEqual(page3.data.students[0].roll, 8021);
});

test('pagination: default limit is 10', async () => {
  const res = await call('GET', '/students?search=Test Student');
  assert.strictEqual(res.data.limit, 10);
  assert.strictEqual(res.data.students.length, 10);
});

test('delete: removes a student', async () => {
  const id = createdIds.pop();
  const res = await call('DELETE', `/students/${id}`);
  assert.strictEqual(res.status, 200);
  const after = await call('GET', `/students/${id}`);
  assert.strictEqual(after.status, 404);
});
