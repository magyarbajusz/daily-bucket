import bcrypt from 'bcryptjs';
import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import jwt from 'jsonwebtoken';
import { MongoClient, ServerApiVersion } from 'mongodb';

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());
app.use((req, _res, next) => {
  console.log(`[api] ${req.method} ${req.url}`);
  next();
});

const MONGODB_URI = process.env.MONGODB_URI as string;
if (!MONGODB_URI) {
  throw new Error('Missing MONGODB_URI in environment');
}
const client = new MongoClient(MONGODB_URI, { serverApi: { version: ServerApiVersion.v1, strict: true, deprecationErrors: true } });
const DB_NAME = 'bucket-data';
const USERS_COLLECTION = 'user';
const JWT_SECRET = 'dev-secret';

async function getUsers() {
  await client.connect();
  const db = client.db(DB_NAME);
  return db.collection(USERS_COLLECTION);
}

app.post('/api/auth/signup', async (req, res) => {
  console.log('Signup endpoint hit');
  try {
    const { name, email, password } = req.body as { name?: string; email?: string; password?: string };
    if (!name || !email || !password) return res.status(400).json({ error: 'Missing fields' });
    console.log('Signup request:', { name, email });
    const users = await getUsers();
    console.log(users);
    const existing = await users.findOne({ email });
    if (existing) return res.status(409).json({ error: 'Email already registered' });
    const hashed = await bcrypt.hash(password, 10);
    const user = { name, email, passwordHash: hashed, createdAt: new Date() };
    await users.insertOne(user);
    const token = jwt.sign({ sub: email }, JWT_SECRET, { expiresIn: '7d' });
    return res.json({ token });
  } catch {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body as { email?: string; password?: string };
    if (!email || !password) return res.status(400).json({ error: 'Missing fields' });
    const users = await getUsers();
    const existing = await users.findOne<{ passwordHash: string }>({ email });
    if (!existing) return res.status(401).json({ error: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, (existing as any).passwordHash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    const token = jwt.sign({ sub: email }, JWT_SECRET, { expiresIn: '7d' });
    return res.json({ token });
  } catch {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

const PORT = Number(process.env.API_PORT ?? 3001);
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});


