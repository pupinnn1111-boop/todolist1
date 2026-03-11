import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { getDB } from './database';

const SESSION_KEY = 'todolist_session';

export interface User {
    id: string;
    username: string;
    created_at: string;
}

// Simple password hashing using SHA-256 with salt
async function hashPassword(password: string): Promise<string> {
    const salt = Crypto.randomUUID();
    const hash = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        salt + password
    );
    return `${salt}:${hash}`;
}

async function verifyPassword(password: string, stored: string): Promise<boolean> {
    const [salt, hash] = stored.split(':');
    const computed = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        salt + password
    );
    return computed === hash;
}

export async function register(username: string, password: string): Promise<User> {
    const db = await getDB();

    // Check if username exists
    const existing = await db.getFirstAsync<{ id: string }>(
        'SELECT id FROM users WHERE username = ?',
        [username]
    );

    if (existing) {
        throw new Error('Username sudah digunakan');
    }

    const id = Crypto.randomUUID();
    const passwordHash = await hashPassword(password);

    await db.runAsync(
        'INSERT INTO users (id, username, password_hash) VALUES (?, ?, ?)',
        [id, username, passwordHash]
    );

    const user: User = { id, username, created_at: new Date().toISOString() };
    await saveSession(user);
    return user;
}

export async function login(username: string, password: string): Promise<User> {
    const db = await getDB();

    const row = await db.getFirstAsync<{
        id: string;
        username: string;
        password_hash: string;
        created_at: string;
    }>('SELECT * FROM users WHERE username = ?', [username]);

    if (!row) {
        throw new Error('Username atau password salah');
    }

    const valid = await verifyPassword(password, row.password_hash);
    if (!valid) {
        throw new Error('Username atau password salah');
    }

    const user: User = { id: row.id, username: row.username, created_at: row.created_at };
    await saveSession(user);
    return user;
}

export async function saveSession(user: User): Promise<void> {
    await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(user));
}

export async function getSession(): Promise<User | null> {
    try {
        const data = await SecureStore.getItemAsync(SESSION_KEY);
        if (data) {
            return JSON.parse(data) as User;
        }
    } catch {
        // ignore
    }
    return null;
}

export async function clearSession(): Promise<void> {
    await SecureStore.deleteItemAsync(SESSION_KEY);
}
