import { Platform } from 'react-native';

const ENV_API_URL = process.env.EXPO_PUBLIC_API_URL;
const DEFAULTS = Platform.select({
  ios: 'http://localhost:8081',
  android: 'http://10.0.2.2:8081',
  default: 'http://localhost:8081',
});

export const API_BASE_URL = (ENV_API_URL && ENV_API_URL.length > 0 ? ENV_API_URL : DEFAULTS)!;

export async function postJson<T>(path: string, body: unknown): Promise<T> {
  console.log(`POST ${API_BASE_URL}${path}`, body);
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || 'Request failed');
  }
  return res.json();
}


