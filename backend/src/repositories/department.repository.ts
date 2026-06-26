import { RowDataPacket } from 'mysql2';
import { pool } from '../config/db';

export interface DepartmentRow extends RowDataPacket {
  id: number;
  name: string;
  description: string | null;
  head_employee_id: number | null;
}

export const departmentRepository = {
  async findAll(): Promise<DepartmentRow[]> {
    const [rows] = await pool.query<DepartmentRow[]>('SELECT * FROM departments ORDER BY name');
    return rows;
  },

  async findById(id: number): Promise<DepartmentRow | null> {
    const [rows] = await pool.query<DepartmentRow[]>('SELECT * FROM departments WHERE id = :id', { id });
    return rows[0] ?? null;
  },

  async create(params: { name: string; description?: string }): Promise<number> {
    const [result] = await pool.query(
      'INSERT INTO departments (name, description) VALUES (:name, :description)',
      { name: params.name, description: params.description ?? null }
    );
    return (result as { insertId: number }).insertId;
  },

  async update(id: number, params: { name?: string; description?: string; headEmployeeId?: number | null }): Promise<void> {
    await pool.query(
      `UPDATE departments SET
        name = COALESCE(:name, name),
        description = COALESCE(:description, description),
        head_employee_id = COALESCE(:headEmployeeId, head_employee_id)
       WHERE id = :id`,
      { id, name: params.name ?? null, description: params.description ?? null, headEmployeeId: params.headEmployeeId ?? null }
    );
  },

  async remove(id: number): Promise<void> {
    await pool.query('DELETE FROM departments WHERE id = :id', { id });
  },
};
