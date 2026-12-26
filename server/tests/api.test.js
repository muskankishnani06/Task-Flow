import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';

// These must be set before importing the app: config/env.js reads them once.
process.env.NODE_ENV = 'test';
process.env.MONGO_URI =
  process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/taskflow_test';
process.env.JWT_SECRET = 'taskflow-test-secret-that-is-longer-than-thirty-two-characters';
process.env.JWT_EXPIRES_IN = '1h';
process.env.CLIENT_URL = 'http://localhost:5173';
process.env.COOKIE_NAME = 'token';
process.env.COOKIE_MAX_AGE_DAYS = '7';
process.env.BCRYPT_SALT_ROUNDS = '4';

const { default: app } = await import('../app.js');
const { connectDB, disconnectDB } = await import('../config/db.js');
const { default: User } = await import('../models/User.js');
const { default: Task } = await import('../models/Task.js');

let server;
let baseUrl;
let userCounter = 0;

const PASSWORD = 'Password123';

const nextEmail = (label = 'user') => {
  userCounter += 1;
  return `${label}.${userCounter}.${Date.now()}@example.com`;
};

const hoursFromNow = (hours) =>
  new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();

const daysFromNow = (days) => hoursFromNow(days * 24);

const startOfToday = () => {
  const current = new Date();
  return new Date(
    current.getFullYear(),
    current.getMonth(),
    current.getDate(),
  ).toISOString();
};

const startOfTomorrow = () => {
  const current = new Date();
  return new Date(
    current.getFullYear(),
    current.getMonth(),
    current.getDate() + 1,
  ).toISOString();
};

const request = async (
  path,
  { method = 'GET', body, rawBody, cookie } = {},
) => {
  const headers = {};

  if (body !== undefined || rawBody !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (cookie) {
    headers.Cookie = cookie;
  }

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body:
      rawBody !== undefined
        ? rawBody
        : body !== undefined
          ? JSON.stringify(body)
          : undefined,
  });

  const setCookies =
    typeof response.headers.getSetCookie === 'function'
      ? response.headers.getSetCookie()
      : [];

  const text = await response.text();
  let json = null;

  if (text) {
    try {
      json = JSON.parse(text);
    } catch {
      json = text;
    }
  }

  return {
    status: response.status,
    body: json,
    setCookies,
    cookie: setCookies.map((value) => value.split(';')[0]).join('; '),
  };
};

const registerUser = async (overrides = {}) => {
  const payload = {
    name: 'Alice Example',
    email: nextEmail('alice'),
    password: PASSWORD,
    confirmPassword: PASSWORD,
    ...overrides,
  };

  const response = await request('/auth/register', {
    method: 'POST',
    body: payload,
  });

  return { ...response, payload };
};

const createTaskFor = async (cookie, overrides = {}) => {
  const payload = {
    title: 'Prepare weekly report',
    description: 'Collect metrics and summarize progress.',
    category: 'Work',
    priority: 'High',
    status: 'Todo',
    dueDate: daysFromNow(2),
    ...overrides,
  };

  const response = await request('/tasks', {
    method: 'POST',
    body: payload,
    cookie,
  });

  return { ...response, payload };
};

const fieldsOf = (response) => response.body.errors.map((error) => error.field);

before(async () => {
  await connectDB(process.env.MONGO_URI);
  await mongoose.connection.dropDatabase();
  await Promise.all([User.init(), Task.init()]);

  await new Promise((resolve, reject) => {
    server = app.listen(0, '127.0.0.1', resolve);
    server.on('error', reject);
  });

  baseUrl = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }

  await mongoose.connection.dropDatabase();
  await disconnectDB();
});

test('GET /health reports the API is running', async () => {
  const response = await request('/health');

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.data.environment, 'test');
});

test('registration validates every field and password confirmation', async () => {
  const invalid = await request('/auth/register', {
    method: 'POST',
    body: {
      name: 'A',
      email: 'not-an-email',
      password: 'short',
      confirmPassword: 'different',
    },
  });

  assert.equal(invalid.status, 400);
  assert.equal(invalid.body.success, false);

  const fields = fieldsOf(invalid);
  for (const field of ['name', 'email', 'password', 'confirmPassword']) {
    assert.ok(fields.includes(field), `expected a ${field} validation error`);
  }
  assert.equal(invalid.setCookies.length, 0);

  const mismatch = await registerUser({
    password: 'Password123',
    confirmPassword: 'Password124',
  });

  assert.equal(mismatch.status, 400);
  assert.ok(fieldsOf(mismatch).includes('confirmPassword'));
});

test('registration hashes the password, sets an httpOnly cookie, and rejects duplicate emails', async () => {
  const email = nextEmail('unique');
  const first = await registerUser({
    name: '  Unique Person  ',
    email: email.toUpperCase(),
  });

  assert.equal(first.status, 201);
  assert.equal(first.body.data.user.name, 'Unique Person');
  assert.equal(first.body.data.user.email, email.toLowerCase());
  assert.equal(first.body.data.user.password, undefined);
  assert.ok(first.body.data.user.createdAt);
  assert.ok(first.body.data.user.updatedAt);

  const setCookie = first.setCookies[0];
  assert.match(setCookie, /HttpOnly/i);
  assert.match(setCookie, /SameSite=Lax/i);
  assert.match(setCookie, /Max-Age=604800/i);

  const stored = await User.findById(first.body.data.user._id).select('+password');
  assert.notEqual(stored.password, PASSWORD);
  assert.notEqual(stored.password, first.payload.password);
  assert.match(stored.password, /^\$2[aby]\$/);

  const duplicate = await registerUser({ email: email.toLowerCase() });
  assert.equal(duplicate.status, 409);
  assert.ok(fieldsOf(duplicate).includes('email'));
});

test('login, session restore, logout, and invalid credentials work correctly', async () => {
  const registered = await registerUser({ email: nextEmail('session') });

  const wrongPassword = await request('/auth/login', {
    method: 'POST',
    body: { email: registered.payload.email, password: 'WrongPassword123' },
  });
  const unknownEmail = await request('/auth/login', {
    method: 'POST',
    body: { email: nextEmail('nobody'), password: PASSWORD },
  });

  assert.equal(wrongPassword.status, 401);
  assert.equal(unknownEmail.status, 401);
  assert.equal(wrongPassword.body.message, 'Invalid email or password.');
  assert.equal(unknownEmail.body.message, 'Invalid email or password.');

  const login = await request('/auth/login', {
    method: 'POST',
    body: { email: registered.payload.email.toUpperCase(), password: PASSWORD },
  });

  assert.equal(login.status, 200);
  assert.equal(login.body.data.user.password, undefined);
  assert.ok(login.cookie.startsWith('token='));

  const me = await request('/auth/me', { cookie: login.cookie });
  assert.equal(me.status, 200);
  assert.equal(me.body.data.user.email, registered.payload.email);

  const logout = await request('/auth/logout', {
    method: 'POST',
    cookie: login.cookie,
  });
  assert.equal(logout.status, 200);
  assert.ok(logout.setCookies[0].startsWith('token=;'));

  const meAfterLogout = await request('/auth/me');
  assert.equal(meAfterLogout.status, 401);

  const tampered = await request('/auth/me', { cookie: 'token=not-a-real-jwt' });
  assert.equal(tampered.status, 401);
});

test('private routes reject unauthenticated and tampered-cookie requests', async () => {
  const routes = [
    ['GET', '/tasks'],
    ['POST', '/tasks'],
    ['GET', '/dashboard/stats'],
    ['GET', '/users/profile'],
    ['PUT', '/users/change-password'],
  ];

  for (const [method, path] of routes) {
    const withoutCookie = await request(path, {
      method,
      body: method === 'GET' ? undefined : {},
    });
    assert.equal(withoutCookie.status, 401, `${method} ${path} without cookie`);

    const badCookie = await request(path, {
      method,
      body: method === 'GET' ? undefined : {},
      cookie: 'token=invalid.token.value',
    });
    assert.equal(badCookie.status, 401, `${method} ${path} with bad cookie`);
  }
});

test('task creation validates input, applies defaults, and ignores a forged user field', async () => {
  const { cookie, body: authBody } = await registerUser({ email: nextEmail('taskvalidate') });
  const forgedUserId = new mongoose.Types.ObjectId().toString();

  const missing = await request('/tasks', {
    method: 'POST',
    body: { title: 'A' },
    cookie,
  });
  assert.equal(missing.status, 400);
  assert.ok(fieldsOf(missing).includes('title'));
  assert.ok(fieldsOf(missing).includes('dueDate'));

  const invalidEnums = await createTaskFor(cookie, {
    category: 'Health',
    priority: 'Urgent',
    status: 'Done',
  });
  assert.equal(invalidEnums.status, 400);
  for (const field of ['category', 'priority', 'status']) {
    assert.ok(fieldsOf(invalidEnums).includes(field));
  }

  const invalidDate = await createTaskFor(cookie, { dueDate: 'not-a-date' });
  assert.equal(invalidDate.status, 400);
  assert.ok(fieldsOf(invalidDate).includes('dueDate'));

  const minimal = await request('/tasks', {
    method: 'POST',
    body: {
      title: '  Plan the sprint  ',
      dueDate: hoursFromNow(4),
      user: forgedUserId,
    },
    cookie,
  });

  assert.equal(minimal.status, 201);
  assert.equal(minimal.body.data.task.title, 'Plan the sprint');
  assert.equal(minimal.body.data.task.description, '');
  assert.equal(minimal.body.data.task.category, 'Personal');
  assert.equal(minimal.body.data.task.priority, 'Medium');
  assert.equal(minimal.body.data.task.status, 'Todo');
  assert.equal(minimal.body.data.task.user, authBody.data.user._id);
  assert.notEqual(minimal.body.data.task.user, forgedUserId);

  const updateAttempt = await request(`/tasks/${minimal.body.data.task._id}`, {
    method: 'PUT',
    body: { title: 'Plan the next sprint', user: forgedUserId },
    cookie,
  });
  assert.equal(updateAttempt.status, 200);
  assert.equal(updateAttempt.body.data.task.user, authBody.data.user._id);
});

test('task CRUD works end to end and returns proper errors for bad or missing IDs', async () => {
  const { cookie, body: authBody } = await registerUser({ email: nextEmail('crud') });

  const created = await createTaskFor(cookie);
  assert.equal(created.status, 201);

  const task = created.body.data.task;
  assert.equal(task.title, created.payload.title);
  assert.equal(task.user, authBody.data.user._id);

  const fetched = await request(`/tasks/${task._id}`, { cookie });
  assert.equal(fetched.status, 200);
  assert.equal(fetched.body.data.task._id, task._id);

  const newDueDate = daysFromNow(5);
  const updated = await request(`/tasks/${task._id}`, {
    method: 'PUT',
    body: {
      title: 'Updated report title',
      description: 'A completely new description.',
      category: 'Study',
      priority: 'Low',
      status: 'In Progress',
      dueDate: newDueDate,
    },
    cookie,
  });

  assert.equal(updated.status, 200);
  assert.equal(updated.body.data.task.title, 'Updated report title');
  assert.equal(updated.body.data.task.description, 'A completely new description.');
  assert.equal(updated.body.data.task.category, 'Study');
  assert.equal(updated.body.data.task.priority, 'Low');
  assert.equal(updated.body.data.task.status, 'In Progress');
  assert.equal(updated.body.data.task.dueDate, newDueDate);

  const list = await request('/tasks', { cookie });
  assert.equal(list.status, 200);
  assert.equal(list.body.data.count, 1);
  assert.equal(list.body.data.tasks[0].title, 'Updated report title');

  const emptyUpdate = await request(`/tasks/${task._id}`, {
    method: 'PUT',
    body: {},
    cookie,
  });
  assert.equal(emptyUpdate.status, 400);
  assert.ok(fieldsOf(emptyUpdate).includes('body'));

  const invalidId = await request('/tasks/not-a-valid-id', { cookie });
  assert.equal(invalidId.status, 400);
  assert.equal(invalidId.body.message, 'Invalid task ID.');

  const invalidUpdateId = await request('/tasks/not-a-valid-id', {
    method: 'PUT',
    body: { title: 'Valid title' },
    cookie,
  });
  assert.equal(invalidUpdateId.status, 400);

  const missingId = new mongoose.Types.ObjectId().toString();
  const missingGet = await request(`/tasks/${missingId}`, { cookie });
  assert.equal(missingGet.status, 404);
  const missingDelete = await request(`/tasks/${missingId}`, {
    method: 'DELETE',
    cookie,
  });
  assert.equal(missingDelete.status, 404);

  const deleted = await request(`/tasks/${task._id}`, {
    method: 'DELETE',
    cookie,
  });
  assert.equal(deleted.status, 200);
  assert.equal(deleted.body.success, true);

  const afterDelete = await request(`/tasks/${task._id}`, { cookie });
  assert.equal(afterDelete.status, 404);

  const deleteAgain = await request(`/tasks/${task._id}`, {
    method: 'DELETE',
    cookie,
  });
  assert.equal(deleteAgain.status, 404);
});

test('one user can never read, update, delete, or list another user’s tasks', async () => {
  const owner = await registerUser({ email: nextEmail('owner') });
  const intruder = await registerUser({
    name: 'Bob Intruder',
    email: nextEmail('intruder'),
  });

  const ownerTask = await createTaskFor(owner.cookie, {
    title: 'Private owner task',
  });
  const taskId = ownerTask.body.data.task._id;

  const intruderList = await request('/tasks', { cookie: intruder.cookie });
  assert.equal(intruderList.status, 200);
  assert.equal(intruderList.body.data.count, 0);

  const intruderGet = await request(`/tasks/${taskId}`, {
    cookie: intruder.cookie,
  });
  assert.equal(intruderGet.status, 404);

  const intruderUpdate = await request(`/tasks/${taskId}`, {
    method: 'PUT',
    body: { title: 'Hijacked title', status: 'Completed' },
    cookie: intruder.cookie,
  });
  assert.equal(intruderUpdate.status, 404);

  const intruderDelete = await request(`/tasks/${taskId}`, {
    method: 'DELETE',
    cookie: intruder.cookie,
  });
  assert.equal(intruderDelete.status, 404);

  const stillThere = await request(`/tasks/${taskId}`, {
    cookie: owner.cookie,
  });
  assert.equal(stillThere.status, 200);
  assert.equal(stillThere.body.data.task.title, 'Private owner task');
  assert.equal(stillThere.body.data.task.status, 'Todo');
});

test('search, filters, scope, sorting, and regex escaping work on database records', async () => {
  const { cookie } = await registerUser({ email: nextEmail('filters') });

  const definitions = [
    { title: 'Alpha planning session', category: 'Work', priority: 'High', status: 'Todo', dueDate: daysFromNow(3) },
    { title: 'Alpha grocery run', category: 'Shopping', priority: 'Low', status: 'In Progress', dueDate: startOfToday() },
    { title: 'Revise study notes', category: 'Study', priority: 'Medium', status: 'Todo', dueDate: daysFromNow(-1) },
    { title: 'Old personal archive', category: 'Personal', priority: 'Medium', status: 'Completed', dueDate: daysFromNow(-1) },
    { title: 'Client follow-up', category: 'Work', priority: 'High', status: 'In Progress', dueDate: startOfTomorrow() },
    { title: 'Read next chapter', category: 'Study', priority: 'Low', status: 'Completed', dueDate: daysFromNow(10) },
  ];

  for (const definition of definitions) {
    const created = await createTaskFor(cookie, definition);
    assert.equal(created.status, 201, `creating ${definition.title}`);
  }

  const titles = async (query) => {
    const response = await request(`/tasks?${query}`, { cookie });
    assert.equal(response.status, 200, query);
    return response.body.data.tasks.map((task) => task.title);
  };

  assert.deepEqual(await titles('search=alpha'), ['Alpha grocery run', 'Alpha planning session']);
  assert.deepEqual(await titles('status=Todo'), ['Revise study notes', 'Alpha planning session']);
  assert.deepEqual(await titles('status=Completed'), ['Read next chapter', 'Old personal archive']);
  assert.deepEqual(await titles('priority=High'), ['Client follow-up', 'Alpha planning session']);
  assert.deepEqual(await titles('category=Work'), ['Client follow-up', 'Alpha planning session']);
  assert.deepEqual(await titles('status=Todo&priority=High'), ['Alpha planning session']);

  assert.deepEqual(await titles('due=overdue'), ['Revise study notes', 'Alpha grocery run']);
  assert.deepEqual(await titles('due=today'), ['Alpha grocery run']);

  const nextSevenDays = await titles('due=next7days');
  assert.equal(nextSevenDays.length, 3);
  assert.deepEqual(
    new Set(nextSevenDays),
    new Set(['Alpha planning session', 'Alpha grocery run', 'Client follow-up']),
  );

  assert.deepEqual(await titles('due=upcoming&sort=dueSoonest'), ['Client follow-up', 'Alpha planning session']);

  const active = await titles('scope=active');
  assert.equal(active.length, 4);
  assert.ok(!active.includes('Old personal archive'));
  assert.ok(!active.includes('Read next chapter'));

  assert.deepEqual(await titles('scope=active&status=Completed'), []);

  const newest = await titles('sort=newest');
  assert.equal(newest[0], 'Read next chapter');
  assert.equal(newest.at(-1), 'Alpha planning session');

  const oldest = await titles('sort=oldest');
  assert.equal(oldest[0], 'Alpha planning session');
  assert.equal(oldest.at(-1), 'Read next chapter');

  const latestDue = await titles('sort=dueLatest');
  assert.equal(latestDue[0], 'Read next chapter');
});

test('title search escapes regex characters instead of treating them as patterns', async () => {
  const { cookie } = await registerUser({ email: nextEmail('regex') });

  await createTaskFor(cookie, { title: '[Draft] Chapter one' });
  await createTaskFor(cookie, { title: 'Draft Chapter two' });

  const response = await request(`/tasks?search=${encodeURIComponent('[Draft]')}`, {
    cookie,
  });

  assert.equal(response.status, 200);
  assert.equal(response.body.data.count, 1);
  assert.equal(response.body.data.tasks[0].title, '[Draft] Chapter one');
});

test('task list rejects invalid or repeated query parameters', async () => {
  const { cookie } = await registerUser({ email: nextEmail('badquery') });
  const invalidQueries = [
    'status=Blocked',
    'priority=Urgent',
    'category=Health',
    'due=soon',
    'sort=random',
    'scope=everything',
    `search=${'a'.repeat(101)}`,
    'status=Todo&status=Work',
    'unknown=value',
    'page=0',
    'page=-1',
    'page=abc',
    'page=1.5',
    'limit=0',
    'limit=101',
    'limit=abc',
    'page=1&page=2',
    'limit=5&limit=5',
  ];

  for (const query of invalidQueries) {
    const response = await request(`/tasks?${query}`, { cookie });
    assert.equal(response.status, 400, query);
    assert.equal(response.body.success, false);
  }
});

test('task list pagination returns stable pages, filter-aware totals, and metadata', async () => {
  const { cookie } = await registerUser({ email: nextEmail('pagination') });

  // 23 tasks, every third one Completed, so totals and filters can be checked.
  for (let index = 1; index <= 23; index += 1) {
    const created = await createTaskFor(cookie, {
      title: `Pagination task ${String(index).padStart(2, '0')}`,
      category: index % 2 === 0 ? 'Work' : 'Personal',
      priority: index % 3 === 0 ? 'High' : 'Medium',
      status: index % 3 === 0 ? 'Completed' : 'Todo',
      dueDate: daysFromNow(index),
    });
    assert.equal(created.status, 201, `creating task ${index}`);
  }

  const pageOne = await request('/tasks', { cookie });
  assert.equal(pageOne.status, 200);
  assert.equal(pageOne.body.data.tasks.length, 10);
  assert.equal(pageOne.body.data.count, 23);
  assert.deepEqual(pageOne.body.data.pagination, {
    page: 1,
    limit: 10,
    total: 23,
    totalPages: 3,
    hasNextPage: true,
    hasPreviousPage: false,
  });

  const pageTwo = await request('/tasks?page=2', { cookie });
  assert.equal(pageTwo.body.data.tasks.length, 10);
  assert.deepEqual(pageTwo.body.data.pagination, {
    page: 2,
    limit: 10,
    total: 23,
    totalPages: 3,
    hasNextPage: true,
    hasPreviousPage: true,
  });

  const pageThree = await request('/tasks?page=3', { cookie });
  assert.equal(pageThree.body.data.tasks.length, 3);
  assert.equal(pageThree.body.data.count, 23);
  assert.deepEqual(pageThree.body.data.pagination, {
    page: 3,
    limit: 10,
    total: 23,
    totalPages: 3,
    hasNextPage: false,
    hasPreviousPage: true,
  });

  // Newest-first default order continues across pages with no duplicates.
  const allTitles = [pageOne, pageTwo, pageThree].flatMap((response) =>
    response.body.data.tasks.map((task) => task.title),
  );
  assert.equal(new Set(allTitles).size, 23);
  assert.equal(allTitles[0], 'Pagination task 23');
  assert.equal(allTitles.at(-1), 'Pagination task 01');

  // Custom limit works together with filters and reports the filtered total.
  const completed = await request('/tasks?status=Completed&page=2&limit=3', { cookie });
  assert.equal(completed.status, 200);
  assert.equal(completed.body.data.count, 7);
  assert.equal(completed.body.data.tasks.length, 3);
  assert.deepEqual(completed.body.data.pagination, {
    page: 2,
    limit: 3,
    total: 7,
    totalPages: 3,
    hasNextPage: true,
    hasPreviousPage: true,
  });
  assert.ok(
    completed.body.data.tasks.every((task) => task.status === 'Completed'),
  );

  // A page past the final page returns an empty page rather than an error.
  const tooFar = await request('/tasks?page=99', { cookie });
  assert.equal(tooFar.status, 200);
  assert.deepEqual(tooFar.body.data.tasks, []);
  assert.equal(tooFar.body.data.count, 23);
  assert.deepEqual(tooFar.body.data.pagination, {
    page: 99,
    limit: 10,
    total: 23,
    totalPages: 3,
    hasNextPage: false,
    hasPreviousPage: true,
  });

  // No matches yields totalPages 0 with an empty first page.
  const noMatches = await request('/tasks?search=zzzz-no-match', { cookie });
  assert.equal(noMatches.status, 200);
  assert.equal(noMatches.body.data.count, 0);
  assert.deepEqual(noMatches.body.data.pagination, {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });
});

test('dashboard stats, status distribution, weekly activity, recent tasks, and deadlines are accurate and user-scoped', async () => {
  const emptyUser = await registerUser({ email: nextEmail('empty') });
  const empty = await request('/dashboard/stats', { cookie: emptyUser.cookie });

  assert.equal(empty.status, 200);
  assert.deepEqual(empty.body.data.stats, {
    total: 0,
    completed: 0,
    pending: 0,
    inProgress: 0,
    overdue: 0,
    completionRate: 0,
  });
  assert.equal(empty.body.data.statusDistribution.length, 3);
  assert.ok(empty.body.data.statusDistribution.every((item) => item.value === 0));
  assert.equal(empty.body.data.weeklyActivity.length, 7);
  assert.ok(empty.body.data.weeklyActivity.every((item) => item.tasks === 0));
  assert.deepEqual(empty.body.data.recentTasks, []);
  assert.deepEqual(empty.body.data.upcomingDeadlines, []);

  const { cookie } = await registerUser({ email: nextEmail('dashboard') });
  const otherUser = await registerUser({ email: nextEmail('dashboardother') });

  // Another user's tasks must never appear in this user's stats.
  await createTaskFor(otherUser.cookie, {
    title: 'Intruder task',
    status: 'Completed',
    dueDate: daysFromNow(-1),
  });

  const definitions = [
    { title: 'Future todo two days', status: 'Todo', dueDate: daysFromNow(2) },
    { title: 'Future progress one day', status: 'In Progress', dueDate: daysFromNow(1) },
    { title: 'Completed past due', status: 'Completed', dueDate: daysFromNow(-1) },
    { title: 'Completed future', status: 'Completed', dueDate: daysFromNow(3) },
    { title: 'Overdue todo', status: 'Todo', dueDate: daysFromNow(-2) },
    { title: 'Overdue progress', status: 'In Progress', dueDate: hoursFromNow(-2) },
    { title: 'Future todo ten days', status: 'Todo', dueDate: daysFromNow(10) },
  ];

  for (const definition of definitions) {
    const created = await createTaskFor(cookie, definition);
    assert.equal(created.status, 201);
  }

  const response = await request('/dashboard/stats', { cookie });
  assert.equal(response.status, 200);

  const { stats, statusDistribution, weeklyActivity, recentTasks, upcomingDeadlines } =
    response.body.data;

  assert.deepEqual(stats, {
    total: 7,
    completed: 2,
    pending: 3,
    inProgress: 2,
    overdue: 2,
    completionRate: 29,
  });

  assert.deepEqual(statusDistribution, [
    { name: 'Todo', value: 3 },
    { name: 'In Progress', value: 2 },
    { name: 'Completed', value: 2 },
  ]);

  assert.equal(weeklyActivity.length, 7);
  assert.equal(
    weeklyActivity.reduce((total, day) => total + day.tasks, 0),
    7,
  );

  assert.equal(recentTasks.length, 5);
  assert.deepEqual(
    recentTasks.map((task) => task.title),
    [
      'Future todo ten days',
      'Overdue progress',
      'Overdue todo',
      'Completed future',
      'Completed past due',
    ],
  );

  assert.deepEqual(
    upcomingDeadlines.map((task) => task.title),
    ['Future progress one day', 'Future todo two days', 'Future todo ten days'],
  );

  const otherStats = await request('/dashboard/stats', { cookie: otherUser.cookie });
  assert.equal(otherStats.body.data.stats.total, 1);
  assert.equal(otherStats.body.data.stats.completed, 1);
});

test('profile retrieval and name update work without exposing or changing the email', async () => {
  const { cookie, payload, body: authBody } = await registerUser();

  const profile = await request('/users/profile', { cookie });
  assert.equal(profile.status, 200);
  assert.equal(profile.body.data.user.name, 'Alice Example');
  assert.equal(profile.body.data.user.email, payload.email);
  assert.equal(profile.body.data.user.password, undefined);
  assert.ok(profile.body.data.user.createdAt);

  const updated = await request('/users/profile', {
    method: 'PUT',
    body: { name: '  Alice Updated  ', email: 'attacker@example.com' },
    cookie,
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.data.user.name, 'Alice Updated');
  assert.equal(updated.body.data.user.email, payload.email);
  assert.equal(updated.body.data.user._id, authBody.data.user._id);

  const invalid = await request('/users/profile', {
    method: 'PUT',
    body: { name: 'A' },
    cookie,
  });
  assert.equal(invalid.status, 400);
  assert.ok(fieldsOf(invalid).includes('name'));

  const me = await request('/auth/me', { cookie });
  assert.equal(me.body.data.user.name, 'Alice Updated');
});

test('password change verifies the current password, hashes the new one, and updates login', async () => {
  const oldPassword = 'OldPassword123';
  const newPassword = 'NewPassword456';
  const { cookie, payload } = await registerUser({
    email: nextEmail('password'),
    password: oldPassword,
    confirmPassword: oldPassword,
  });

  const wrongCurrent = await request('/users/change-password', {
    method: 'PUT',
    body: {
      currentPassword: 'WrongPassword999',
      newPassword,
      confirmPassword: newPassword,
    },
    cookie,
  });
  assert.equal(wrongCurrent.status, 400);
  assert.ok(fieldsOf(wrongCurrent).includes('currentPassword'));

  const samePassword = await request('/users/change-password', {
    method: 'PUT',
    body: {
      currentPassword: oldPassword,
      newPassword: oldPassword,
      confirmPassword: oldPassword,
    },
    cookie,
  });
  assert.equal(samePassword.status, 400);
  assert.ok(fieldsOf(samePassword).includes('newPassword'));

  const mismatch = await request('/users/change-password', {
    method: 'PUT',
    body: {
      currentPassword: oldPassword,
      newPassword,
      confirmPassword: 'SomethingElse789',
    },
    cookie,
  });
  assert.equal(mismatch.status, 400);
  assert.ok(fieldsOf(mismatch).includes('confirmPassword'));

  const changed = await request('/users/change-password', {
    method: 'PUT',
    body: {
      currentPassword: oldPassword,
      newPassword,
      confirmPassword: newPassword,
    },
    cookie,
  });
  assert.equal(changed.status, 200);
  assert.equal(changed.body.data, null);

  const stored = await User.findOne({ email: payload.email }).select('+password');
  assert.notEqual(stored.password, newPassword);
  assert.match(stored.password, /^\$2[aby]\$/);
  assert.equal(await stored.comparePassword(newPassword), true);
  assert.equal(await stored.comparePassword(oldPassword), false);

  const oldLogin = await request('/auth/login', {
    method: 'POST',
    body: { email: payload.email, password: oldPassword },
  });
  assert.equal(oldLogin.status, 401);

  const newLogin = await request('/auth/login', {
    method: 'POST',
    body: { email: payload.email, password: newPassword },
  });
  assert.equal(newLogin.status, 200);
  assert.equal(newLogin.body.data.user.password, undefined);
});

test('malformed JSON and unknown API routes return consistent JSON errors', async () => {
  const malformed = await request('/auth/login', {
    method: 'POST',
    rawBody: '{"email": "broken"',
  });

  assert.equal(malformed.status, 400);
  assert.equal(malformed.body.success, false);
  assert.match(malformed.body.message, /Malformed JSON/i);

  const unknown = await request('/this-route-does-not-exist');
  assert.equal(unknown.status, 404);
  assert.equal(unknown.body.success, false);
});
