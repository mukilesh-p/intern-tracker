const request = require('supertest');
const app = require('../src/app');
const Application = require('../src/models/Application');
const db = require('./db');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

// Registers a user and returns their auth header.
async function authHeader(email = 'a@example.com') {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name: 'User', email, password: 'secret123' });
  return { Authorization: `Bearer ${res.body.data.token}` };
}

const sample = { company: 'Frigga Cloud Labs', role: 'Software Developer Intern', status: 'Applied' };

describe('Applications API', () => {
  let auth;
  beforeEach(async () => {
    auth = await authHeader();
  });

  it('requires authentication', async () => {
    const res = await request(app).get('/api/applications');
    expect(res.status).toBe(401);
  });

  it('creates an application and stores it in MongoDB', async () => {
    const res = await request(app).post('/api/applications').set(auth).send(sample);

    expect(res.status).toBe(201);
    expect(res.body.data.company).toBe(sample.company);

    const inDb = await Application.findById(res.body.data._id);
    expect(inDb).not.toBeNull();
    expect(inDb.role).toBe(sample.role);
  });

  it('ignores attempts to set the owner field', async () => {
    const res = await request(app)
      .post('/api/applications')
      .set(auth)
      .send({ ...sample, user: '507f1f77bcf86cd799439011' });
    expect(res.status).toBe(201);
    expect(res.body.data.user).not.toBe('507f1f77bcf86cd799439011');
  });

  it('validates required fields and status values', async () => {
    const missing = await request(app).post('/api/applications').set(auth).send({ role: 'Intern' });
    expect(missing.status).toBe(400);
    expect(missing.body.errors.map((e) => e.field)).toContain('company');

    const badStatus = await request(app)
      .post('/api/applications')
      .set(auth)
      .send({ ...sample, status: 'Hired' });
    expect(badStatus.status).toBe(400);

    const badLink = await request(app)
      .post('/api/applications')
      .set(auth)
      .send({ ...sample, jobLink: 'not a url' });
    expect(badLink.status).toBe(400);
  });

  it('lists only the current user\'s applications, with search and status filters', async () => {
    await request(app).post('/api/applications').set(auth).send(sample);
    await request(app)
      .post('/api/applications')
      .set(auth)
      .send({ company: 'Zoho', role: 'Backend Intern', status: 'Interview' });

    const otherUser = await authHeader('b@example.com');
    const otherList = await request(app).get('/api/applications').set(otherUser);
    expect(otherList.body.count).toBe(0);

    const all = await request(app).get('/api/applications').set(auth);
    expect(all.body.count).toBe(2);

    const searched = await request(app).get('/api/applications?search=zoho').set(auth);
    expect(searched.body.count).toBe(1);
    expect(searched.body.data[0].company).toBe('Zoho');

    const filtered = await request(app).get('/api/applications?status=Applied').set(auth);
    expect(filtered.body.count).toBe(1);

    // Regex characters in search must not crash the query
    const special = await request(app).get('/api/applications?search=(c%2B%2B').set(auth);
    expect(special.status).toBe(200);
  });

  it('gets, updates and deletes a single application', async () => {
    const created = await request(app).post('/api/applications').set(auth).send(sample);
    const id = created.body.data._id;

    const got = await request(app).get(`/api/applications/${id}`).set(auth);
    expect(got.status).toBe(200);

    const updated = await request(app).put(`/api/applications/${id}`).set(auth).send({ status: 'Interview' });
    expect(updated.status).toBe(200);
    expect(updated.body.data.status).toBe('Interview');
    expect((await Application.findById(id)).status).toBe('Interview');

    const deleted = await request(app).delete(`/api/applications/${id}`).set(auth);
    expect(deleted.status).toBe(200);
    expect(await Application.findById(id)).toBeNull();

    const afterDelete = await request(app).get(`/api/applications/${id}`).set(auth);
    expect(afterDelete.status).toBe(404);
  });

  it('returns 400 for a malformed id and 404 for another user\'s application', async () => {
    const bad = await request(app).get('/api/applications/123').set(auth);
    expect(bad.status).toBe(400);

    const created = await request(app).post('/api/applications').set(auth).send(sample);
    const otherUser = await authHeader('b@example.com');
    const id = created.body.data._id;

    expect((await request(app).get(`/api/applications/${id}`).set(otherUser)).status).toBe(404);
    expect((await request(app).put(`/api/applications/${id}`).set(otherUser).send({ status: 'Offer' })).status).toBe(404);
    expect((await request(app).delete(`/api/applications/${id}`).set(otherUser)).status).toBe(404);
  });

  it('rejects an update with no valid fields', async () => {
    const created = await request(app).post('/api/applications').set(auth).send(sample);
    const res = await request(app).put(`/api/applications/${created.body.data._id}`).set(auth).send({ foo: 'bar' });
    expect(res.status).toBe(400);
  });

  it('returns dashboard stats and upcoming deadlines', async () => {
    const inThreeDays = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();
    await request(app).post('/api/applications').set(auth).send({ ...sample, deadline: inThreeDays });
    await request(app).post('/api/applications').set(auth).send({ ...sample, status: 'Offer', deadline: inThreeDays });
    await request(app).post('/api/applications').set(auth).send({ ...sample, status: 'Interview' });

    const res = await request(app).get('/api/applications/stats').set(auth);
    expect(res.status).toBe(200);
    expect(res.body.data.total).toBe(3);
    expect(res.body.data.byStatus.Applied).toBe(1);
    expect(res.body.data.byStatus.Offer).toBe(1);
    expect(res.body.data.byStatus.Rejected).toBe(0);
    // The Offer one is closed, so only one upcoming deadline
    expect(res.body.data.upcomingDeadlines).toHaveLength(1);
  });

  it('returns 404 JSON for unknown routes', async () => {
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});
