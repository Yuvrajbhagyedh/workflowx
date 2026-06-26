USE workflowx;

INSERT INTO roles (name, description) VALUES
  ('ADMIN', 'Full system access'),
  ('HR', 'Manages employees, leaves, and recruitment'),
  ('MANAGER', 'Manages projects and tasks for their team'),
  ('EMPLOYEE', 'Standard employee access')
ON DUPLICATE KEY UPDATE description = VALUES(description);

INSERT INTO permissions (code, description) VALUES
  ('employee.create', 'Create employee records'),
  ('employee.update', 'Update employee records'),
  ('employee.delete', 'Delete employee records'),
  ('project.create', 'Create projects'),
  ('project.update', 'Update projects'),
  ('project.delete', 'Delete projects'),
  ('task.assign', 'Assign tasks to employees'),
  ('leave.approve', 'Approve or reject leave requests'),
  ('report.generate', 'Generate and export reports')
ON DUPLICATE KEY UPDATE description = VALUES(description);

-- Default admin user: admin@workflowx.com / Admin@12345 (bcrypt hash, change after first login)
INSERT INTO users (email, password_hash, full_name, role, is_active, is_email_verified)
VALUES (
  'admin@workflowx.com',
  '$2b$12$Vw0kV4tQ8jvKQ6rqgXh1XO1Yqg0o2GZ0e5b8r9t8aFhq8e9hY1g0u',
  'System Administrator',
  'ADMIN',
  1,
  1
) ON DUPLICATE KEY UPDATE full_name = VALUES(full_name);

-- Every user that can be a manager/assigner needs an employees row too (audit trails reference employees.id, not users.id).
INSERT INTO employees (employee_code, user_id, designation, joining_date)
SELECT 'EMP0000', id, 'System Administrator', CURDATE() FROM users WHERE email = 'admin@workflowx.com'
ON DUPLICATE KEY UPDATE designation = VALUES(designation);

INSERT INTO departments (name, description) VALUES
  ('Engineering', 'Software development and IT'),
  ('Human Resources', 'Recruitment and employee relations'),
  ('Sales', 'Client acquisition and revenue')
ON DUPLICATE KEY UPDATE description = VALUES(description);

INSERT INTO skills (name) VALUES
  ('JavaScript'), ('TypeScript'), ('React'), ('Node.js'), ('MySQL'), ('Project Management')
ON DUPLICATE KEY UPDATE name = VALUES(name);
