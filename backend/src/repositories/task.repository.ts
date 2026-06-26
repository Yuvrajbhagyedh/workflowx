import { RowDataPacket } from 'mysql2';
import { pool } from '../config/db';
import { CreateTaskInput, UpdateTaskInput } from '../types/task.types';

export interface TaskRow extends RowDataPacket {
  id: number;
  project_id: number;
  project_name: string;
  title: string;
  description: string | null;
  assigned_to: number;
  assignee_name: string | null;
  assigned_by: number;
  priority: string;
  status: string;
  estimated_hours: string;
  actual_hours: string;
  progress_percent: number;
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

interface CountRow extends RowDataPacket {
  total: number;
}

const BASE_SELECT = `
  SELECT t.*, p.name AS project_name, au.full_name AS assignee_name
  FROM tasks t
  JOIN projects p ON p.id = t.project_id
  JOIN employees ae ON ae.id = t.assigned_to
  JOIN users au ON au.id = ae.user_id
`;

export const taskRepository = {
  async findAndCount(params: {
    page: number;
    limit: number;
    projectId?: number;
    assignedTo?: number;
    status?: string;
  }): Promise<{ rows: TaskRow[]; total: number }> {
    const conditions: string[] = [];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const values: any = {};

    if (params.projectId) {
      conditions.push('t.project_id = :projectId');
      values.projectId = params.projectId;
    }
    if (params.assignedTo) {
      conditions.push('t.assigned_to = :assignedTo');
      values.assignedTo = params.assignedTo;
    }
    if (params.status) {
      conditions.push('t.status = :status');
      values.status = params.status;
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const offset = (params.page - 1) * params.limit;

    const [rows] = await pool.query<TaskRow[]>(
      `${BASE_SELECT} ${whereClause} ORDER BY t.created_at DESC LIMIT :limit OFFSET :offset`,
      { ...values, limit: params.limit, offset }
    );

    const [countRows] = await pool.query<CountRow[]>(
      `SELECT COUNT(*) AS total FROM tasks t ${whereClause}`,
      values
    );

    return { rows, total: Number(countRows[0].total) };
  },

  async findById(id: number): Promise<TaskRow | null> {
    const [rows] = await pool.query<TaskRow[]>(`${BASE_SELECT} WHERE t.id = :id`, { id });
    return rows[0] ?? null;
  },

  async create(input: CreateTaskInput & { assignedBy: number }): Promise<number> {
    const [result] = await pool.query(
      `INSERT INTO tasks (project_id, title, description, assigned_to, assigned_by, priority, estimated_hours, due_date)
       VALUES (:projectId, :title, :description, :assignedTo, :assignedBy, :priority, :estimatedHours, :dueDate)`,
      {
        projectId: input.projectId,
        title: input.title,
        description: input.description ?? null,
        assignedTo: input.assignedTo,
        assignedBy: input.assignedBy,
        priority: input.priority ?? 'MEDIUM',
        estimatedHours: input.estimatedHours ?? 0,
        dueDate: input.dueDate ?? null,
      }
    );
    return (result as { insertId: number }).insertId;
  },

  async update(id: number, input: UpdateTaskInput): Promise<void> {
    await pool.query(
      `UPDATE tasks SET
        title = COALESCE(:title, title),
        description = COALESCE(:description, description),
        priority = COALESCE(:priority, priority),
        status = COALESCE(:status, status),
        progress_percent = COALESCE(:progressPercent, progress_percent),
        actual_hours = COALESCE(:actualHours, actual_hours),
        due_date = COALESCE(:dueDate, due_date)
       WHERE id = :id`,
      {
        id,
        title: input.title ?? null,
        description: input.description ?? null,
        priority: input.priority ?? null,
        status: input.status ?? null,
        progressPercent: input.progressPercent ?? null,
        actualHours: input.actualHours ?? null,
        dueDate: input.dueDate ?? null,
      }
    );
  },

  async remove(id: number): Promise<void> {
    await pool.query('DELETE FROM tasks WHERE id = :id', { id });
  },

  async logHistory(taskId: number, changedBy: number, field: string, oldValue: string, newValue: string): Promise<void> {
    await pool.query(
      `INSERT INTO task_history (task_id, changed_by, field_changed, old_value, new_value)
       VALUES (:taskId, :changedBy, :field, :oldValue, :newValue)`,
      { taskId, changedBy, field, oldValue, newValue }
    );
  },

  async getHistory(taskId: number): Promise<RowDataPacket[]> {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT th.*, u.full_name AS changed_by_name FROM task_history th
       JOIN employees e ON e.id = th.changed_by
       JOIN users u ON u.id = e.user_id
       WHERE th.task_id = :taskId ORDER BY th.changed_at DESC`,
      { taskId }
    );
    return rows;
  },
};
