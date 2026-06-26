import { RowDataPacket } from 'mysql2';
import { pool } from '../config/db';

export interface SessionRow extends RowDataPacket {
  id: string;
  user_id: number;
  refresh_token_hash: string;
  expires_at: string;
  revoked: 0 | 1;
}

export const sessionRepository = {
  async create(params: {
    id: string;
    userId: number;
    refreshTokenHash: string;
    expiresAt: Date;
    userAgent?: string;
    ip?: string;
  }): Promise<void> {
    await pool.query(
      `INSERT INTO sessions (id, user_id, refresh_token_hash, expires_at, user_agent, ip_address, revoked)
       VALUES (:id, :userId, :refreshTokenHash, :expiresAt, :userAgent, :ip, 0)`,
      params
    );
  },

  async findById(id: string): Promise<SessionRow | null> {
    const [rows] = await pool.query<SessionRow[]>(
      'SELECT * FROM sessions WHERE id = :id LIMIT 1',
      { id }
    );
    return rows[0] ?? null;
  },

  async revoke(id: string): Promise<void> {
    await pool.query('UPDATE sessions SET revoked = 1 WHERE id = :id', { id });
  },

  async revokeAllForUser(userId: number): Promise<void> {
    await pool.query('UPDATE sessions SET revoked = 1 WHERE user_id = :userId', { userId });
  },
};
