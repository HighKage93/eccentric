import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import path from 'path';
import fs from 'fs';
import app from '../src/app';

let mongoServer: MongoMemoryServer;
let authToken: string;
const testFilePath = path.join(__dirname, 'fixtures', 'test.png');

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());

  // Create fixture directory and minimal PNG
  const fixturesDir = path.join(__dirname, 'fixtures');
  if (!fs.existsSync(fixturesDir)) fs.mkdirSync(fixturesDir, { recursive: true });

  // Valid 1x1 red PNG (binary)
  const pngBuffer = Buffer.from(
    '89504e470d0a1a0a0000000d4948445200000001000000010802000000907753de0000000c4944415478016360f8cf000000030001e221bc330000000049454e44ae426082',
    'hex'
  );
  fs.writeFileSync(testFilePath, pngBuffer);

  const regRes = await request(app).post('/api/auth/register').send({
    name: 'Tester',
    email: 'tester@test.com',
    password: 'test1234',
  });
  authToken = regRes.body.token;
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
  if (fs.existsSync(testFilePath)) fs.unlinkSync(testFilePath);
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    if (key !== 'users') await collections[key].deleteMany({});
  }
});

describe('POST /api/assets/upload', () => {
  it('uploads a file and returns asset metadata', async () => {
    const res = await request(app)
      .post('/api/assets/upload')
      .set('Authorization', `Bearer ${authToken}`)
      .attach('file', testFilePath)
      .field('tags', 'test,demo');

    expect(res.status).toBe(201);
    expect(res.body.originalName).toBe('test.png');
    expect(res.body.mimeType).toBe('image/png');
    expect(res.body.tags).toEqual(['test', 'demo']);
  });

  it('returns 401 without token', async () => {
    const res = await request(app).post('/api/assets/upload').attach('file', testFilePath);
    expect(res.status).toBe(401);
  });

  it('returns 400 when no file is sent', async () => {
    const res = await request(app)
      .post('/api/assets/upload')
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.status).toBe(400);
  });
});

describe('GET /api/assets', () => {
  beforeEach(async () => {
    await request(app)
      .post('/api/assets/upload')
      .set('Authorization', `Bearer ${authToken}`)
      .attach('file', testFilePath)
      .field('tags', 'demo');
  });

  it('lists assets for the authenticated user', async () => {
    const res = await request(app)
      .get('/api/assets')
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('filters by type=image', async () => {
    const res = await request(app)
      .get('/api/assets?type=image')
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.status).toBe(200);
    res.body.forEach((a: { mimeType: string }) => expect(a.mimeType).toMatch(/^image\//));
  });

  it('filters by tag', async () => {
    const res = await request(app)
      .get('/api/assets?tag=demo')
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.status).toBe(200);
    res.body.forEach((a: { tags: string[] }) => expect(a.tags).toContain('demo'));
  });

  it('returns 401 without token', async () => {
    const res = await request(app).get('/api/assets');
    expect(res.status).toBe(401);
  });
});
