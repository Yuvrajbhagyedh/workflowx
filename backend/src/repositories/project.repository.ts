import { RowDataPacket } from 'mysql2';
import { PoolConnection } from 'mysql2/promise';
import { pool } from '../config/db';
import { CreateProjectInput, UpdateProjectInput } from '../types/project.types';

export interface ProjectRow extends RowDataPacket {
  id: number;
  name: string;
  description: string | null;
  client_name: string | null;
  manager_id: number;
  manager_name: string | null;
  priority: string;
  status: string;
  budget: string;
  progress_percent: number;
  start_date: string | null;
  deadline: string | null;
  created_at: string;
}

interface CountRow extends RowDataPacket {
  total: number;
}

export interface ProjectMemberRow extends RowDataPacket {
  employee_id: number;
  full_name: string;
  designation: string | null;
  role_in_project: string | null;
}

const BASE_SELECT = `
  SELECT p.*, mu.full_name AS manager_name
  FROM projects p
  JOIN employees me ON me.id = p.manager_id
  JOIN users mu ON mu.id = me.user_id
`;

export const projectRepository = {
  async findAndCount(params: {
    page: number;
    limit: number;
    status?: string;
    managerId?: number;
    memberId?: number;
  }): Promise<{ rows: ProjectRow[]; total: number }> {
    const conditions: string[] = [];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const values: any = {};

    if (params.status) {
      conditions.push('p.status = :status');
      values.status = params.status;
    }
    if (params.managerId) {
      conditions.push('p.manager_id = :managerId');
      values.managerId = params.managerId;
    }
    let joinClause = '';
    if (params.memberId) {
      joinClause = 'JOIN project_members pm ON pm.project_id = p.id';
      conditions.push('pm.employee_id = :memberId');
      values.memberId = params.memberId;
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const offset = (params.page - 1) * params.limit;

    const [rows] = await pool.query<ProjectRow[]>(
      `${BASE_SELECT} ${joinClause} ${whereClause} ORDER BY p.created_at DESC LIMIT :limit OFFSET :offset`,
      { ...values, limit: params.limit, offset }
    );

    const [countRows] = await pool.query<CountRow[]>(
      `SELECT COUNT(*) AS total FROM projects p ${joinClause} ${whereClause}`,
      values
    );

    return { rows, total: Number(countRows[0].total) };
  },

  async findById(id: number): Promise<ProjectRow | null> {
    const [rows] = await pool.query<ProjectRow[]>(`${BASE_SELECT} WHERE p.id = :id`, { id });
    return rows[0] ?? null;
  },

  async create(conn: PoolConnection, input: CreateProjectInput): Promise<number> {
    const [result] = await conn.query(
      `INSERT INTO projects (name, description, client_name, manager_id, priority, status, budget, start_date, deadline)
       VALUES (:name, :description, :clientName, :managerId, :priority, :status, :budget, :startDate, :deadline)`,
      {
        name: input.name,
        description: input.description ?? null,
        clientName: input.clientName ?? null,
        managerId: input.managerId,
        priority: input.priority ?? 'MEDIUM',
        status: input.status ?? 'PLANNED',
        budget: input.budget ?? 0,
        startDate: input.startDate ?? null,
        deadline: input.deadline ?? null,
      }
    );
    return (result as { insertId: number }).insertId;
  },

  async update(id: number, input: UpdateProjectInput): Promise<void> {
    await pool.query(
      `UPDATE projects SET
        name = COALESCE(:name, name),
        description = COALESCE(:description, description),
        client_name = COALESCE(:clientName, client_name),
        priority = COALESCE(:priority, priority),
        status = COALESCE(:status, status),
        budget = COALESCE(:budget, budget),
        start_date = COALESCE(:startDate, start_date),
        deadline = COALESCE(:deadline, deadline),
        progress_percent = COALESCE(:progressPercent, progress_percent)
       WHERE id = :id`,
      {
        id,
        name: input.name ?? null,
        description: input.description ?? null,
        clientName: input.clientName ?? null,
        priority: input.priority ?? null,
        status: input.status ?? null,
        budget: input.budget ?? null,
        startDate: input.startDate ?? null,
        deadline: input.deadline ?? null,
        progressPercent: input.progressPercent ?? null,
      }
    );
  },

  async remove(id: number): Promise<void> {
    await pool.query('DELETE FROM projects WHERE id = :id', { id });
  },

  async addMembers(conn: PoolConnection, projectId: number, employeeIds: number[]): Promise<void> {
    if (employeeIds.length === 0) return;
    const values = employeeIds.map((employeeId) => [projectId, employeeId]);
    await conn.query(
      'INSERT IGNORE INTO project_members (project_id, employee_id) VALUES ?',
      [values]
    );
  },

  async removeMember(projectId: number, employeeId: number): Promise<void> {
    await pool.query('DELETE FROM project_members WHERE project_id = :projectId AND employee_id = :employeeId', {
      projectId,
      employeeId,
    });
  },

  async getMembers(projectId: number): Promise<ProjectMemberRow[]> {
    const [rows] = await pool.query<ProjectMemberRow[]>(
      `SELECT pm.employee_id, u.full_name, e.designation, pm.role_in_project
       FROM project_members pm
       JOIN employees e ON e.id = pm.employee_id
       JOIN users u ON u.id = e.user_id
       WHERE pm.project_id = :projectId`,
      { projectId }
    );
    return rows;
  },

  async isMember(projectId: number, employeeId: number): Promise<boolean> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT 1 FROM project_members WHERE project_id = :projectId AND employee_id = :employeeId',
      { projectId, employeeId }
    );
    return rows.length > 0;
  },

  async recalculateProgress(projectId: number): Promise<void> {
    await pool.query('CALL sp_recalculate_project_progress(:projectId)', { projectId });
  },
};
