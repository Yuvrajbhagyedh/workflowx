import { withTransaction } from '../config/db';
import { employeeRepository } from '../repositories/employee.repository';
import { userRepository } from '../repositories/user.repository';
import { ApiError } from '../utils/ApiError';
import { generateRandomToken, hashPassword } from '../utils/password';
import { sendMail } from '../utils/mailer';
import { RoleName } from '../types/auth.types';
import { CreateEmployeeInput, UpdateEmployeeInput } from '../types/employee.types';

export const employeeService = {
  async list(params: { page: number; limit: number; search?: string; departmentId?: number; isActive?: boolean }) {
    const { rows, total } = await employeeRepository.findAndCount(params);
    return {
      employees: rows,
      meta: {
        page: params.page,
        limit: params.limit,
        total,
        totalPages: Math.ceil(total / params.limit) || 1,
      },
    };
  },

  async getById(id: number) {
    const employee = await employeeRepository.findById(id);
    if (!employee) throw ApiError.notFound('Employee not found');
    const skills = await employeeRepository.getSkills(id);
    const salary = await employeeRepository.getLatestSalary(id);
    return { ...employee, skills, salary };
  },

  async create(input: CreateEmployeeInput & { role: RoleName }) {
    const existingUser = await userRepository.findByEmail(input.email);
    if (existingUser) throw ApiError.conflict('A user with this email already exists');

    const temporaryPassword = generateRandomToken().slice(0, 12);
    const passwordHash = await hashPassword(temporaryPassword);

    const employeeId = await withTransaction(async (conn) => {
      const userId = await userRepository.createVerified(conn, {
        email: input.email,
        passwordHash,
        fullName: input.fullName,
        role: input.role,
      });

      const employeeCode = await employeeRepository.generateNextEmployeeCode(conn);
      const id = await employeeRepository.create(conn, userId, employeeCode, input);

      if (input.skillIds?.length) {
        await employeeRepository.setSkills(conn, id, input.skillIds);
      }

      if (input.basicSalary !== undefined) {
        await employeeRepository.upsertSalary(conn, id, {
          basicSalary: input.basicSalary,
          allowances: input.allowances ?? 0,
          deductions: input.deductions ?? 0,
        });
      }

      return id;
    });

    await sendMail(
      input.email,
      'Welcome to WorkFlowX',
      `<p>Hi ${input.fullName},</p><p>Your WorkFlowX account has been created.</p>
       <p>Email: ${input.email}<br/>Temporary password: <b>${temporaryPassword}</b></p>
       <p>Please log in and change your password as soon as possible.</p>`
    );

    return this.getById(employeeId);
  },

  async update(id: number, input: UpdateEmployeeInput) {
    const existing = await employeeRepository.findById(id);
    if (!existing) throw ApiError.notFound('Employee not found');
    await employeeRepository.update(id, input);
    return this.getById(id);
  },

  async setSkills(id: number, skillIds: number[]) {
    const existing = await employeeRepository.findById(id);
    if (!existing) throw ApiError.notFound('Employee not found');
    await withTransaction((conn) => employeeRepository.setSkills(conn, id, skillIds));
    return this.getById(id);
  },

  async updateSalary(id: number, params: { basicSalary: number; allowances: number; deductions: number }) {
    const existing = await employeeRepository.findById(id);
    if (!existing) throw ApiError.notFound('Employee not found');
    await withTransaction((conn) => employeeRepository.upsertSalary(conn, id, params));
    return employeeRepository.getLatestSalary(id);
  },

  async deactivate(id: number) {
    const existing = await employeeRepository.findById(id);
    if (!existing) throw ApiError.notFound('Employee not found');
    await employeeRepository.setActive(id, false);
  },

  async activate(id: number) {
    const existing = await employeeRepository.findById(id);
    if (!existing) throw ApiError.notFound('Employee not found');
    await employeeRepository.setActive(id, true);
  },

  async remove(id: number) {
    const existing = await employeeRepository.findById(id);
    if (!existing) throw ApiError.notFound('Employee not found');
    await employeeRepository.remove(id);
  },

  async setProfilePhoto(id: number, url: string) {
    const existing = await employeeRepository.findById(id);
    if (!existing) throw ApiError.notFound('Employee not found');
    await employeeRepository.setProfilePhoto(id, url);
    return this.getById(id);
  },
};
