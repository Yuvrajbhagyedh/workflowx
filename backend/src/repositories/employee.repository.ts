import { RowDataPacket } from 'mysql2';
import { PoolConnection } from 'mysql2/promise';
import { pool } from '../config/db';
import { CreateEmployeeInput, UpdateEmployeeInput } from '../types/employee.types';

export interface EmployeeRow extends RowDataPacket {
  id: number;
  employee_code: string;
  user_id: number;
  email: string;
  full_name: string;
  role: string;
  phone: string | null;
  department_id: number | null;
  department_name: string | null;
  manager_id: number | null;
  manager_name: string | null;
  designation: string | null;
  joining_date: string | null;
  experience_years: number;
  education: string | null;
  address: string | null;
  emergency_contact_name: string | null;
  emergency_contact_phone: string | null;
  profile_photo_url: string | null;
  is_active: 0 | 1;
  created_at: string;
}

interface CountRow extends RowDataPacket {
  total: number;
}

interface EmployeeSkillRow extends RowDataPacket {
  id: number;
  name: string;
  proficiency: string;
}

export interface SalaryRow extends RowDataPacket {
  id: number;
  employee_id: number;
  basic_salary: string;
  allowances: string;
  deductions: string;
  effective_from: string;
}

const BASE_SELECT = `
  SELECT e.*, u.email, u.full_name, u.role,
         d.name AS department_name,
         m.id AS manager_id, mu.full_name AS manager_name
  FROM employees e
  JOIN users u ON u.id = e.user_id
  LEFT JOIN departments d ON d.id = e.department_id
  LEFT JOIN employees m ON m.id = e.manager_id
  LEFT JOIN users mu ON mu.id = m.user_id
`;

export const employeeRepository = {
  async findAndCount(params: {
    page: number;
    limit: number;
    search?: string;
    departmentId?: number;
    isActive?: boolean;
  }): Promise<{ rows: EmployeeRow[]; total: number }> {
    const conditions: string[] = [];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const values: any = {};

    if (params.search) {
      conditions.push('(u.full_name LIKE :search OR u.email LIKE :search OR e.employee_code LIKE :search)');
      values.search = `%${params.search}%`;
    }
    if (params.departmentId) {
      conditions.push('e.department_id = :departmentId');
      values.departmentId = params.departmentId;
    }
    if (params.isActive !== undefined) {
      conditions.push('e.is_active = :isActive');
      values.isActive = params.isActive ? 1 : 0;
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const offset = (params.page - 1) * params.limit;

    const [rows] = await pool.query<EmployeeRow[]>(
      `${BASE_SELECT} ${whereClause} ORDER BY e.created_at DESC LIMIT :limit OFFSET :offset`,
      { ...values, limit: params.limit, offset }
    );

    const [countRows] = await pool.query<CountRow[]>(
      `SELECT COUNT(*) AS total FROM employees e JOIN users u ON u.id = e.user_id ${whereClause}`,
      values
    );

    return { rows, total: Number(countRows[0].total) };
  },

  async findById(id: number): Promise<EmployeeRow | null> {
    const [rows] = await pool.query<EmployeeRow[]>(`${BASE_SELECT} WHERE e.id = :id`, { id });
    return rows[0] ?? null;
  },

  async findByUserId(userId: number): Promise<EmployeeRow | null> {
    const [rows] = await pool.query<EmployeeRow[]>(`${BASE_SELECT} WHERE e.user_id = :userId`, { userId });
    return rows[0] ?? null;
  },

  async generateNextEmployeeCode(conn: PoolConnection): Promise<string> {
    const [rows] = await conn.query<RowDataPacket[]>(
      'SELECT employee_code FROM employees ORDER BY id DESC LIMIT 1'
    );
    const last = rows[0]?.employee_code as string | undefined;
    const nextSeq = last ? Number(last.replace('EMP', '')) + 1 : 1;
    return `EMP${String(nextSeq).padStart(4, '0')}`;
  },

  async create(conn: PoolConnection, userId: number, employeeCode: string, input: CreateEmployeeInput): Promise<number> {
    const [result] = await conn.query(
      `INSERT INTO employees (
        employee_code, user_id, phone, department_id, manager_id, designation,
        joining_date, experience_years, education, address,
        emergency_contact_name, emergency_contact_phone
      ) VALUES (
        :employeeCode, :userId, :phone, :departmentId, :managerId, :designation,
        :joiningDate, :experienceYears, :education, :address,
        :emergencyContactName, :emergencyContactPhone
      )`,
      {
        employeeCode,
        userId,
        phone: input.phone ?? null,
        departmentId: input.departmentId ?? null,
        managerId: input.managerId ?? null,
        designation: input.designation ?? null,
        joiningDate: input.joiningDate ?? null,
        experienceYears: input.experienceYears ?? 0,
        education: input.education ?? null,
        address: input.address ?? null,
        emergencyContactName: input.emergencyContactName ?? null,
        emergencyContactPhone: input.emergencyContactPhone ?? null,
      }
    );
    return (result as { insertId: number }).insertId;
  },

  async update(id: number, input: UpdateEmployeeInput): Promise<void> {
    await pool.query(
      `UPDATE employees SET
        phone = COALESCE(:phone, phone),
        department_id = :departmentId,
        manager_id = :managerId,
        designation = COALESCE(:designation, designation),
        joining_date = COALESCE(:joiningDate, joining_date),
        experience_years = COALESCE(:experienceYears, experience_years),
        education = COALESCE(:education, education),
        address = COALESCE(:address, address),
        emergency_contact_name = COALESCE(:emergencyContactName, emergency_contact_name),
        emergency_contact_phone = COALESCE(:emergencyContactPhone, emergency_contact_phone)
       WHERE id = :id`,
      {
        id,
        phone: input.phone ?? null,
        departmentId: input.departmentId ?? null,
        managerId: input.managerId ?? null,
        designation: input.designation ?? null,
        joiningDate: input.joiningDate ?? null,
        experienceYears: input.experienceYears ?? null,
        education: input.education ?? null,
        address: input.address ?? null,
        emergencyContactName: input.emergencyContactName ?? null,
        emergencyContactPhone: input.emergencyContactPhone ?? null,
      }
    );
  },

  async setActive(id: number, isActive: boolean): Promise<void> {
    await pool.query('UPDATE employees SET is_active = :isActive WHERE id = :id', {
      id,
      isActive: isActive ? 1 : 0,
    });
  },

  async remove(id: number): Promise<void> {
    await pool.query('DELETE FROM employees WHERE id = :id', { id });
  },

  async setProfilePhoto(id: number, url: string): Promise<void> {
    await pool.query('UPDATE employees SET profile_photo_url = :url WHERE id = :id', { id, url });
  },

  async setSkills(conn: PoolConnection, employeeId: number, skillIds: number[]): Promise<void> {
    await conn.query('DELETE FROM employee_skills WHERE employee_id = :employeeId', { employeeId });
    if (skillIds.length === 0) return;
    const values = skillIds.map((skillId) => [employeeId, skillId]);
    await conn.query('INSERT INTO employee_skills (employee_id, skill_id) VALUES ?', [values]);
  },

  async getSkills(employeeId: number): Promise<{ id: number; name: string; proficiency: string }[]> {
    const [rows] = await pool.query<EmployeeSkillRow[]>(
      `SELECT s.id, s.name, es.proficiency FROM employee_skills es
       JOIN skills s ON s.id = es.skill_id WHERE es.employee_id = :employeeId`,
      { employeeId }
    );
    return rows;
  },

  async upsertSalary(conn: PoolConnection, employeeId: number, params: { basicSalary: number; allowances: number; deductions: number }): Promise<void> {
    await conn.query(
      `INSERT INTO salary (employee_id, basic_salary, allowances, deductions, effective_from)
       VALUES (:employeeId, :basicSalary, :allowances, :deductions, CURDATE())`,
      { employeeId, ...params }
    );
  },

  async getLatestSalary(employeeId: number): Promise<SalaryRow | null> {
    const [rows] = await pool.query<SalaryRow[]>(
      'SELECT * FROM salary WHERE employee_id = :employeeId ORDER BY effective_from DESC, id DESC LIMIT 1',
      { employeeId }
    );
    return rows[0] ?? null;
  },
};
