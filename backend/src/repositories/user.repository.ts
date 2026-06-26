import { RowDataPacket } from 'mysql2';
import { PoolConnection } from 'mysql2/promise';
import { pool } from '../config/db';
import { RoleName } from '../types/auth.types';

export interface UserRow extends RowDataPacket {
  id: number;
  email: string;
  password_hash: string;
  full_name: string;
  role: RoleName;
  is_active: 0 | 1;
  is_email_verified: 0 | 1;
}

export const userRepository = {
  async findByEmail(email: string): Promise<UserRow | null> {
    const [rows] = await pool.query<UserRow[]>(
      'SELECT * FROM users WHERE email = :email LIMIT 1',
      { email }
    );
    return rows[0] ?? null;
  },

  async findById(id: number): Promise<UserRow | null> {
    const [rows] = await pool.query<UserRow[]>(
      'SELECT * FROM users WHERE id = :id LIMIT 1',
      { id }
    );
    return rows[0] ?? null;
  },

  async create(params: {
    email: string;
    passwordHash: string;
    fullName: string;
    role: RoleName;
    verificationTokenHash: string;
  }): Promise<number> {
    const [result] = await pool.query(
      `INSERT INTO users (email, password_hash, full_name, role, is_active, is_email_verified, verification_token_hash)
       VALUES (:email, :passwordHash, :fullName, :role, 1, 0, :verificationTokenHash)`,
      params
    );
    return (result as { insertId: number }).insertId;
  },

  async createVerified(
    conn: PoolConnection,
    params: { email: string; passwordHash: string; fullName: string; role: RoleName }
  ): Promise<number> {
    const [result] = await conn.query(
      `INSERT INTO users (email, password_hash, full_name, role, is_active, is_email_verified)
       VALUES (:email, :passwordHash, :fullName, :role, 1, 1)`,
      params
    );
    return (result as { insertId: number }).insertId;
  },

  async markEmailVerified(userId: number): Promise<void> {
    await pool.query(
      'UPDATE users SET is_email_verified = 1, verification_token_hash = NULL WHERE id = :userId',
      { userId }
    );
  },

  async findByVerificationTokenHash(tokenHash: string): Promise<UserRow | null> {
    const [rows] = await pool.query<UserRow[]>(
      'SELECT * FROM users WHERE verification_token_hash = :tokenHash LIMIT 1',
      { tokenHash }
    );
    return rows[0] ?? null;
  },

  async setResetToken(userId: number, tokenHash: string, expiresAt: Date): Promise<void> {
    await pool.query(
      'UPDATE users SET reset_token_hash = :tokenHash, reset_token_expires_at = :expiresAt WHERE id = :userId',
      { userId, tokenHash, expiresAt }
    );
  },

  async findByResetTokenHash(tokenHash: string): Promise<UserRow | null> {
    const [rows] = await pool.query<UserRow[]>(
      `SELECT * FROM users WHERE reset_token_hash = :tokenHash
       AND reset_token_expires_at > NOW() LIMIT 1`,
      { tokenHash }
    );
    return rows[0] ?? null;
  },

  async updatePassword(userId: number, passwordHash: string): Promise<void> {
    await pool.query(
      `UPDATE users SET password_hash = :passwordHash, reset_token_hash = NULL,
       reset_token_expires_at = NULL WHERE id = :userId`,
      { userId, passwordHash }
    );
  },

  async setActive(userId: number, isActive: boolean): Promise<void> {
    await pool.query('UPDATE users SET is_active = :isActive WHERE id = :userId', {
      userId,
      isActive: isActive ? 1 : 0,
    });
  },
};
