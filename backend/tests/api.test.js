const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const request = require('supertest');
const { Server } = require('socket.io');

process.env.NODE_ENV = 'test';
process.env.USE_IN_MEMORY_DB = 'true';
process.env.JWT_SECRET = 'taskflow_test_secret_key_for_integration_suite_12345';
process.env.JWT_EXPIRES_IN = '1d';

const { connectDB, disconnectDB } = require('../config/db');
const { createApp } = require('../app');
const { setupSocketIO } = require('../socket/socketHandler');
const User = require('../models/User');

describe('TASKFLOW Full-Stack API Integration Tests', () => {
  let app;
  let server;
  let io;
  let userAToken;
  let userBToken;
  let userATaskId;
  let userAOverdueTaskId;

  before(async () => {
    await connectDB();
    app = createApp();
    server = http.createServer(app);
    io = new Server(server);
    setupSocketIO(io);
    app.set('io', io);
    await new Promise((resolve) => server.listen(0, resolve));
  });

  after(async () => {
    io.close();
    await new Promise((resolve) => server.close(resolve));
    await disconnectDB();
  });

  it('rejects unauthenticated access to protected endpoints', async () => {
    const meRes = await request(app).get('/api/auth/me');
    assert.equal(meRes.status, 401);

    const tasksRes = await request(app).get('/api/tasks');
    assert.equal(tasksRes.status, 401);

    const createRes = await request(app).post('/api/tasks').send({ title: 'Unauthorized' });
    assert.equal(createRes.status, 401);
  });

  it('registers a new user and hashes password with bcrypt (never stores plain text)', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Alice Johnson',
      email: 'alice@taskflow.dev',
      password: 'Password123!',
      confirmPassword: 'Password123!',
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.ok(res.body.token);
    assert.equal(res.body.user.email, 'alice@taskflow.dev');
    assert.equal(res.body.user.password, undefined);

    const dbUser = await User.findOne({ email: 'alice@taskflow.dev' }).select('+password');
    assert.ok(dbUser);
    assert.notEqual(dbUser.password, 'Password123!');
    assert.ok(dbUser.password.startsWith('$2'));

    userAToken = res.body.token;
  });

  it('prevents duplicate registration and mismatched confirmPassword', async () => {
    const dupRes = await request(app).post('/api/auth/register').send({
      name: 'Alice Clone',
      email: 'alice@taskflow.dev',
      password: 'Password123!',
      confirmPassword: 'Password123!',
    });
    assert.equal(dupRes.status, 409);

    const mismatchRes = await request(app).post('/api/auth/register').send({
      name: 'Bob',
      email: 'bob-mismatch@taskflow.dev',
      password: 'Password123!',
      confirmPassword: 'DifferentPassword!',
    });
    assert.equal(mismatchRes.status, 400);
  });

  it('logs in existing user and rejects invalid credentials', async () => {
    const badRes = await request(app).post('/api/auth/login').send({
      email: 'alice@taskflow.dev',
      password: 'WrongPassword!',
    });
    assert.equal(badRes.status, 401);

    const okRes = await request(app).post('/api/auth/login').send({
      email: 'alice@taskflow.dev',
      password: 'Password123!',
      rememberMe: true,
    });
    assert.equal(okRes.status, 200);
    assert.ok(okRes.body.token);
    userAToken = okRes.body.token;

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${userAToken}`);
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.user.name, 'Alice Johnson');
  });

  it('creates tasks, computes live analytics, and supports search/filter/sort', async () => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    const fmt = (d) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

    const t1 = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${userAToken}`)
      .send({
        title: 'Design API Architecture',
        description: 'Define REST endpoints and Mongoose schemas',
        category: 'Engineering',
        priority: 'High',
        status: 'In Progress',
        startDate: fmt(today),
        dueDate: fmt(tomorrow),
      });
    assert.equal(t1.status, 201);
    userATaskId = t1.body.task._id;

    const t2 = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${userAToken}`)
      .send({
        title: 'Submit Sprint Retro Notes',
        description: 'Share blockers with team',
        category: 'Work',
        priority: 'Low',
        status: 'To Do',
        dueDate: fmt(yesterday),
      });
    assert.equal(t2.status, 201);
    userAOverdueTaskId = t2.body.task._id;

    // Search by title
    const searchRes = await request(app)
      .get('/api/tasks?search=Architecture')
      .set('Authorization', `Bearer ${userAToken}`);
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.body.count, 1);
    assert.equal(searchRes.body.tasks[0].title, 'Design API Architecture');

    // Filter by priority & sort by priority
    const filterRes = await request(app)
      .get('/api/tasks?priority=High&status=In%20Progress')
      .set('Authorization', `Bearer ${userAToken}`);
    assert.equal(filterRes.status, 200);
    assert.equal(filterRes.body.count, 1);

    const sortPriorityRes = await request(app)
      .get('/api/tasks?sort=priority')
      .set('Authorization', `Bearer ${userAToken}`);
    assert.equal(sortPriorityRes.body.tasks[0].priority, 'High');
    assert.equal(sortPriorityRes.body.tasks[1].priority, 'Low');

    // Verify dynamic analytics
    assert.equal(sortPriorityRes.body.stats.total, 2);
    assert.equal(sortPriorityRes.body.stats.completed, 0);
    assert.equal(sortPriorityRes.body.stats.pending, 2);
    assert.equal(sortPriorityRes.body.stats.inProgress, 1);
    assert.equal(sortPriorityRes.body.stats.overdue, 1);
    assert.equal(sortPriorityRes.body.stats.completionPercentage, 0);
  });

  it('updates task, marks completed, and updates dashboard stats immediately', async () => {
    const putRes = await request(app)
      .put(`/api/tasks/${userATaskId}`)
      .set('Authorization', `Bearer ${userAToken}`)
      .send({
        title: 'Design & Document API Architecture',
        priority: 'Medium',
      });
    assert.equal(putRes.status, 200);
    assert.equal(putRes.body.task.title, 'Design & Document API Architecture');
    assert.equal(putRes.body.task.priority, 'Medium');

    const patchRes = await request(app)
      .patch(`/api/tasks/${userATaskId}/status`)
      .set('Authorization', `Bearer ${userAToken}`)
      .send({ status: 'Completed' });
    assert.equal(patchRes.status, 200);
    assert.equal(patchRes.body.task.status, 'Completed');
    assert.ok(patchRes.body.task.completedAt);

    const listRes = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${userAToken}`);
    assert.equal(listRes.body.stats.total, 2);
    assert.equal(listRes.body.stats.completed, 1);
    assert.equal(listRes.body.stats.completionPercentage, 50);
  });

  it('strictly prevents User B from reading, updating, or deleting User A tasks', async () => {
    const regB = await request(app).post('/api/auth/register').send({
      name: 'Bob Smith',
      email: 'bob@taskflow.dev',
      password: 'Password123!',
      confirmPassword: 'Password123!',
    });
    assert.equal(regB.status, 201);
    userBToken = regB.body.token;

    // User B sees 0 tasks
    const listB = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${userBToken}`);
    assert.equal(listB.status, 200);
    assert.equal(listB.body.count, 0);

    // User B cannot get User A's task by ID
    const getForbidden = await request(app)
      .get(`/api/tasks/${userATaskId}`)
      .set('Authorization', `Bearer ${userBToken}`);
    assert.equal(getForbidden.status, 403);

    // User B cannot update User A's task
    const putForbidden = await request(app)
      .put(`/api/tasks/${userATaskId}`)
      .set('Authorization', `Bearer ${userBToken}`)
      .send({ title: 'Hacked' });
    assert.equal(putForbidden.status, 403);

    // User B cannot change status of User A's task
    const patchForbidden = await request(app)
      .patch(`/api/tasks/${userATaskId}/status`)
      .set('Authorization', `Bearer ${userBToken}`)
      .send({ status: 'To Do' });
    assert.equal(patchForbidden.status, 403);

    // User B cannot delete User A's task
    const delForbidden = await request(app)
      .delete(`/api/tasks/${userATaskId}`)
      .set('Authorization', `Bearer ${userBToken}`);
    assert.equal(delForbidden.status, 403);
  });

  it('deletes own task and recalculates stats', async () => {
    const delRes = await request(app)
      .delete(`/api/tasks/${userAOverdueTaskId}`)
      .set('Authorization', `Bearer ${userAToken}`);
    assert.equal(delRes.status, 200);

    const afterList = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${userAToken}`);
    assert.equal(afterList.body.stats.total, 1);
    assert.equal(afterList.body.stats.completed, 1);
    assert.equal(afterList.body.stats.overdue, 0);
    assert.equal(afterList.body.stats.completionPercentage, 100);
    assert.equal(Array.isArray(afterList.body.stats.weeklyActivity), true);
    assert.equal(afterList.body.stats.weeklyActivity.length, 7);
  });

  it('updates profile, notification preferences, and password via PUT /api/auth/me', async () => {
    const badPw = await request(app)
      .put('/api/auth/me')
      .set('Authorization', `Bearer ${userAToken}`)
      .send({
        name: 'Alice Updated',
        currentPassword: 'WrongPassword!',
        newPassword: 'NewPassword456!',
      });
    assert.equal(badPw.status, 401);

    const okUpdate = await request(app)
      .put('/api/auth/me')
      .set('Authorization', `Bearer ${userAToken}`)
      .send({
        name: 'Alice Updated',
        preferences: { overdueAlerts: false, dueTodayAlerts: true },
        currentPassword: 'Password123!',
        newPassword: 'NewPassword456!',
      });
    assert.equal(okUpdate.status, 200);
    assert.equal(okUpdate.body.user.name, 'Alice Updated');
    assert.equal(okUpdate.body.user.preferences.overdueAlerts, false);
    assert.equal(okUpdate.body.user.preferences.dueTodayAlerts, true);

    const loginNew = await request(app).post('/api/auth/login').send({
      email: 'alice@taskflow.dev',
      password: 'NewPassword456!',
    });
    assert.equal(loginNew.status, 200);
  });
});
