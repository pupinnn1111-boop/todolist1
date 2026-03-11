import * as Crypto from 'expo-crypto';
import { getDB } from './database';

export interface Todo {
    id: string;
    user_id: string;
    title: string;
    description: string;
    completed: number;
    created_at: string;
    updated_at: string;
}

export async function getTodos(userId: string): Promise<Todo[]> {
    const db = await getDB();
    return await db.getAllAsync<Todo>(
        'SELECT * FROM todos WHERE user_id = ? ORDER BY created_at DESC',
        [userId]
    );
}

export async function createTodo(
    userId: string,
    title: string,
    description: string = ''
): Promise<Todo> {
    const db = await getDB();
    const id = Crypto.randomUUID();
    const now = new Date().toISOString();

    await db.runAsync(
        'INSERT INTO todos (id, user_id, title, description, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
        [id, userId, title, description, now, now]
    );

    const todo = await db.getFirstAsync<Todo>(
        'SELECT * FROM todos WHERE id = ?',
        [id]
    );

    return todo!;
}

export async function updateTodo(
    id: string,
    userId: string,
    updates: { title?: string; description?: string; completed?: boolean }
): Promise<Todo | null> {
    const db = await getDB();
    const now = new Date().toISOString();

    const existing = await db.getFirstAsync<Todo>(
        'SELECT * FROM todos WHERE id = ? AND user_id = ?',
        [id, userId]
    );

    if (!existing) return null;

    const title = updates.title !== undefined ? updates.title : existing.title;
    const description = updates.description !== undefined ? updates.description : existing.description;
    const completed = updates.completed !== undefined ? (updates.completed ? 1 : 0) : existing.completed;

    await db.runAsync(
        'UPDATE todos SET title = ?, description = ?, completed = ?, updated_at = ? WHERE id = ? AND user_id = ?',
        [title, description, completed, now, id, userId]
    );

    return await db.getFirstAsync<Todo>('SELECT * FROM todos WHERE id = ?', [id]);
}

export async function deleteTodo(id: string, userId: string): Promise<boolean> {
    const db = await getDB();
    const result = await db.runAsync(
        'DELETE FROM todos WHERE id = ? AND user_id = ?',
        [id, userId]
    );
    return result.changes > 0;
}

export async function toggleTodo(id: string, userId: string): Promise<Todo | null> {
    const db = await getDB();
    const existing = await db.getFirstAsync<Todo>(
        'SELECT * FROM todos WHERE id = ? AND user_id = ?',
        [id, userId]
    );

    if (!existing) return null;

    const newCompleted = existing.completed ? 0 : 1;
    const now = new Date().toISOString();

    await db.runAsync(
        'UPDATE todos SET completed = ?, updated_at = ? WHERE id = ? AND user_id = ?',
        [newCompleted, now, id, userId]
    );

    return await db.getFirstAsync<Todo>('SELECT * FROM todos WHERE id = ?', [id]);
}
