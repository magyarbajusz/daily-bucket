import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import { MongoClient, ServerApiVersion } from 'mongodb';

dotenv.config();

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

export async function POST(req: Request, mode: any)
{
  const login_status = mode.mode;
  if (login_status != "signup" && login_status != "login") {
    console.log("login_status: ", login_status, "mode", mode);
    return new Response(JSON.stringify({ error: 'Invalid login status' }), { status: 400 });
  }
  const { name, email, password } = await req.json() as { name?: string; email?: string; password?: string };
  if (!email || !password || (login_status === "signup" && !name)) {
    return new Response(JSON.stringify({ error: 'Missing fields' }), { status: 400 });
  }
  try {
    const users = await getUsers();
    if (login_status === "signup") {
      const existing = await users.findOne({ email });
      if (existing) return new Response(JSON.stringify({ error: 'Email already registered' }), { status: 409 });
      const hashed = await bcrypt.hash(password, 10);
      const user = { name, email, passwordHash: hashed, createdAt: new Date() };
      await users.insertOne(user);
      const token = jwt.sign({ sub: email }, JWT_SECRET, { expiresIn: '7d' });
      return new Response(JSON.stringify({ token }), { status: 200 });
    }
    else {
      const existing = await users.findOne<{ passwordHash: string }>({ email });
      if (!existing) return new Response(JSON.stringify({ error: 'Invalid credentials' }), { status: 401 });
      const ok = await bcrypt.compare(password, (existing as any).passwordHash);
      if (!ok) return new Response(JSON.stringify({ error: 'Invalid credentials' }), { status: 401 });
      const token = jwt.sign({ sub: email }, JWT_SECRET, { expiresIn: '7d' });
      return new Response(JSON.stringify({ token }), { status: 200 });
    }
  } catch {
    return new Response(JSON.stringify({ error: 'Internal server error' }), { status: 500 });
  }
}

