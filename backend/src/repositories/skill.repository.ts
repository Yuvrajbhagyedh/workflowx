import { RowDataPacket } from 'mysql2';
import { pool } from '../config/db';

export interface SkillRow extends RowDataPacket {
  id: number;
  name: string;
}

export const skillRepository = {
  async findAll(): Promise<SkillRow[]> {
    const [rows] = await pool.query<SkillRow[]>('SELECT * FROM skills ORDER BY name');
    return rows;
  },

  async create(name: string): Promise<number> {
    const [result] = await pool.query('INSERT INTO skills (name) VALUES (:name)', { name });
    return (result as { insertId: number }).insertId;
  },
};
