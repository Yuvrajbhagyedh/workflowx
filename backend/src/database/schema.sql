-- ============================================================
-- WorkFlowX - Enterprise Workforce & Project Management System
-- Normalized MySQL Schema
-- ============================================================

CREATE DATABASE IF NOT EXISTS workflowx CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE workflowx;

SET FOREIGN_KEY_CHECKS = 0;

-- ------------------------------------------------------------
-- Roles & Permissions
-- ------------------------------------------------------------
CREATE TABLE roles (
  id TINYINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(20) NOT NULL UNIQUE COMMENT 'ADMIN, HR, MANAGER, EMPLOYEE',
  description VARCHAR(255)
) ENGINE=InnoDB;

CREATE TABLE permissions (
  id SMALLINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(100) NOT NULL UNIQUE COMMENT 'e.g. employee.create, project.delete',
  description VARCHAR(255)
) ENGINE=InnoDB;

CREATE TABLE role_permissions (
  role_id TINYINT UNSIGNED NOT NULL,
  permission_id SMALLINT UNSIGNED NOT NULL,
  PRIMARY KEY (role_id, permission_id),
  CONSTRAINT fk_rp_role FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
  CONSTRAINT fk_rp_permission FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Users & Sessions (Auth)
-- ------------------------------------------------------------
CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(150) NOT NULL,
  role ENUM('ADMIN','HR','MANAGER','EMPLOYEE') NOT NULL DEFAULT 'EMPLOYEE',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  is_email_verified TINYINT(1) NOT NULL DEFAULT 0,
  verification_token_hash VARCHAR(64) NULL,
  reset_token_hash VARCHAR(64) NULL,
  reset_token_expires_at DATETIME NULL,
  last_login_at DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_role (role),
  INDEX idx_users_verification_token (verification_token_hash),
  INDEX idx_users_reset_token (reset_token_hash)
) ENGINE=InnoDB;

CREATE TABLE sessions (
  id CHAR(36) PRIMARY KEY COMMENT 'UUID, matches refresh token sessionId claim',
  user_id INT UNSIGNED NOT NULL,
  refresh_token_hash VARCHAR(64) NOT NULL,
  user_agent VARCHAR(255),
  ip_address VARCHAR(45),
  revoked TINYINT(1) NOT NULL DEFAULT 0,
  expires_at DATETIME NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_sessions_user (user_id),
  INDEX idx_sessions_expires (expires_at)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Departments
-- ------------------------------------------------------------
CREATE TABLE departments (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description VARCHAR(255),
  head_employee_id INT UNSIGNED NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Employees
-- ------------------------------------------------------------
CREATE TABLE employees (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  employee_code VARCHAR(20) NOT NULL UNIQUE,
  user_id INT UNSIGNED NOT NULL UNIQUE,
  phone VARCHAR(20),
  department_id INT UNSIGNED NULL,
  manager_id INT UNSIGNED NULL COMMENT 'self-reference to employees.id',
  designation VARCHAR(100),
  joining_date DATE,
  experience_years DECIMAL(4,1) DEFAULT 0,
  education VARCHAR(255),
  address VARCHAR(255),
  emergency_contact_name VARCHAR(100),
  emergency_contact_phone VARCHAR(20),
  profile_photo_url VARCHAR(255),
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_employees_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_employees_department FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL,
  CONSTRAINT fk_employees_manager FOREIGN KEY (manager_id) REFERENCES employees(id) ON DELETE SET NULL,
  INDEX idx_employees_department (department_id),
  INDEX idx_employees_manager (manager_id)
) ENGINE=InnoDB;

ALTER TABLE departments
  ADD CONSTRAINT fk_departments_head FOREIGN KEY (head_employee_id) REFERENCES employees(id) ON DELETE SET NULL;

CREATE TABLE salary (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  employee_id INT UNSIGNED NOT NULL,
  basic_salary DECIMAL(12,2) NOT NULL DEFAULT 0,
  allowances DECIMAL(12,2) NOT NULL DEFAULT 0,
  deductions DECIMAL(12,2) NOT NULL DEFAULT 0,
  effective_from DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_salary_employee FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
  INDEX idx_salary_employee (employee_id)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Skills
-- ------------------------------------------------------------
CREATE TABLE skills (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE employee_skills (
  employee_id INT UNSIGNED NOT NULL,
  skill_id INT UNSIGNED NOT NULL,
  proficiency ENUM('BEGINNER','INTERMEDIATE','ADVANCED','EXPERT') DEFAULT 'INTERMEDIATE',
  PRIMARY KEY (employee_id, skill_id),
  CONSTRAINT fk_es_employee FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
  CONSTRAINT fk_es_skill FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Projects
-- ------------------------------------------------------------
CREATE TABLE projects (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  client_name VARCHAR(150),
  manager_id INT UNSIGNED NOT NULL COMMENT 'employees.id',
  priority ENUM('LOW','MEDIUM','HIGH','CRITICAL') NOT NULL DEFAULT 'MEDIUM',
  status ENUM('PLANNED','IN_PROGRESS','ON_HOLD','COMPLETED','CANCELLED') NOT NULL DEFAULT 'PLANNED',
  budget DECIMAL(14,2) DEFAULT 0,
  progress_percent TINYINT UNSIGNED NOT NULL DEFAULT 0,
  start_date DATE,
  deadline DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_projects_manager FOREIGN KEY (manager_id) REFERENCES employees(id) ON DELETE RESTRICT,
  CONSTRAINT chk_progress_percent CHECK (progress_percent BETWEEN 0 AND 100),
  INDEX idx_projects_status (status),
  INDEX idx_projects_manager (manager_id)
) ENGINE=InnoDB;

CREATE TABLE project_members (
  project_id INT UNSIGNED NOT NULL,
  employee_id INT UNSIGNED NOT NULL,
  role_in_project VARCHAR(100),
  added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (project_id, employee_id),
  CONSTRAINT fk_pm_project FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  CONSTRAINT fk_pm_employee FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE milestones (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  project_id INT UNSIGNED NOT NULL,
  title VARCHAR(150) NOT NULL,
  due_date DATE,
  is_completed TINYINT(1) NOT NULL DEFAULT 0,
  completed_at DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_milestones_project FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  INDEX idx_milestones_project (project_id)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Tasks
-- ------------------------------------------------------------
CREATE TABLE tasks (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  project_id INT UNSIGNED NOT NULL,
  title VARCHAR(150) NOT NULL,
  description TEXT,
  assigned_to INT UNSIGNED NOT NULL COMMENT 'employees.id',
  assigned_by INT UNSIGNED NOT NULL COMMENT 'employees.id',
  priority ENUM('LOW','MEDIUM','HIGH','CRITICAL') NOT NULL DEFAULT 'MEDIUM',
  status ENUM('TODO','IN_PROGRESS','IN_REVIEW','DONE','BLOCKED') NOT NULL DEFAULT 'TODO',
  estimated_hours DECIMAL(6,2) DEFAULT 0,
  actual_hours DECIMAL(6,2) DEFAULT 0,
  progress_percent TINYINT UNSIGNED NOT NULL DEFAULT 0,
  due_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_tasks_project FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  CONSTRAINT fk_tasks_assignee FOREIGN KEY (assigned_to) REFERENCES employees(id) ON DELETE RESTRICT,
  CONSTRAINT fk_tasks_assigner FOREIGN KEY (assigned_by) REFERENCES employees(id) ON DELETE RESTRICT,
  INDEX idx_tasks_project (project_id),
  INDEX idx_tasks_assignee (assigned_to),
  INDEX idx_tasks_status (status)
) ENGINE=InnoDB;

CREATE TABLE task_history (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  task_id INT UNSIGNED NOT NULL,
  changed_by INT UNSIGNED NOT NULL COMMENT 'employees.id',
  field_changed VARCHAR(50) NOT NULL,
  old_value VARCHAR(255),
  new_value VARCHAR(255),
  changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_th_task FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
  CONSTRAINT fk_th_employee FOREIGN KEY (changed_by) REFERENCES employees(id) ON DELETE RESTRICT,
  INDEX idx_task_history_task (task_id)
) ENGINE=InnoDB;

CREATE TABLE deadline_extension_requests (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  task_id INT UNSIGNED NOT NULL,
  requested_by INT UNSIGNED NOT NULL,
  requested_due_date DATE NOT NULL,
  reason TEXT,
  status ENUM('PENDING','APPROVED','REJECTED') NOT NULL DEFAULT 'PENDING',
  reviewed_by INT UNSIGNED NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  reviewed_at DATETIME NULL,
  CONSTRAINT fk_der_task FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
  CONSTRAINT fk_der_requester FOREIGN KEY (requested_by) REFERENCES employees(id) ON DELETE CASCADE,
  CONSTRAINT fk_der_reviewer FOREIGN KEY (reviewed_by) REFERENCES employees(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Comments (polymorphic: project or task)
-- ------------------------------------------------------------
CREATE TABLE comments (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  commentable_type ENUM('PROJECT','TASK') NOT NULL,
  commentable_id INT UNSIGNED NOT NULL,
  author_id INT UNSIGNED NOT NULL COMMENT 'employees.id',
  body TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_comments_author FOREIGN KEY (author_id) REFERENCES employees(id) ON DELETE CASCADE,
  INDEX idx_comments_target (commentable_type, commentable_id)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Files (polymorphic: project, task, employee document)
-- ------------------------------------------------------------
CREATE TABLE files (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  fileable_type ENUM('PROJECT','TASK','EMPLOYEE') NOT NULL,
  fileable_id INT UNSIGNED NOT NULL,
  uploaded_by INT UNSIGNED NOT NULL COMMENT 'employees.id',
  original_name VARCHAR(255) NOT NULL,
  stored_path VARCHAR(500) NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  size_bytes INT UNSIGNED NOT NULL,
  category ENUM('IMAGE','DOCUMENT','RESUME','CERTIFICATE','DELIVERABLE','OTHER') NOT NULL DEFAULT 'OTHER',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_files_uploader FOREIGN KEY (uploaded_by) REFERENCES employees(id) ON DELETE CASCADE,
  INDEX idx_files_target (fileable_type, fileable_id)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Activity Logs / Audit Logs
-- ------------------------------------------------------------
CREATE TABLE activity_logs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  loggable_type ENUM('PROJECT','TASK') NOT NULL,
  loggable_id INT UNSIGNED NOT NULL,
  actor_id INT UNSIGNED NOT NULL COMMENT 'employees.id',
  action VARCHAR(100) NOT NULL,
  description VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_activity_actor FOREIGN KEY (actor_id) REFERENCES employees(id) ON DELETE CASCADE,
  INDEX idx_activity_target (loggable_type, loggable_id)
) ENGINE=InnoDB;

CREATE TABLE audit_logs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NULL,
  action VARCHAR(100) NOT NULL,
  entity VARCHAR(100) NOT NULL,
  entity_id INT UNSIGNED NULL,
  metadata JSON,
  ip_address VARCHAR(45),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_audit_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_audit_entity (entity, entity_id),
  INDEX idx_audit_created (created_at)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Attendance
-- ------------------------------------------------------------
CREATE TABLE attendance (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  employee_id INT UNSIGNED NOT NULL,
  attendance_date DATE NOT NULL,
  check_in_time DATETIME NULL,
  check_out_time DATETIME NULL,
  working_hours DECIMAL(5,2) DEFAULT 0,
  overtime_hours DECIMAL(5,2) DEFAULT 0,
  is_late TINYINT(1) NOT NULL DEFAULT 0,
  status ENUM('PRESENT','ABSENT','HALF_DAY','ON_LEAVE') NOT NULL DEFAULT 'PRESENT',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_attendance_employee FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
  UNIQUE KEY uq_attendance_employee_date (employee_id, attendance_date),
  INDEX idx_attendance_date (attendance_date)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Leave Management
-- ------------------------------------------------------------
CREATE TABLE holidays (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  holiday_date DATE NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE leave_balances (
  employee_id INT UNSIGNED NOT NULL,
  year SMALLINT UNSIGNED NOT NULL,
  leave_type ENUM('CASUAL','SICK','EARNED','UNPAID') NOT NULL,
  total_days DECIMAL(5,1) NOT NULL DEFAULT 0,
  used_days DECIMAL(5,1) NOT NULL DEFAULT 0,
  PRIMARY KEY (employee_id, year, leave_type),
  CONSTRAINT fk_lb_employee FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE leaves (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  employee_id INT UNSIGNED NOT NULL,
  leave_type ENUM('CASUAL','SICK','EARNED','UNPAID') NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  total_days DECIMAL(5,1) NOT NULL,
  reason TEXT,
  status ENUM('PENDING','APPROVED','REJECTED','CANCELLED') NOT NULL DEFAULT 'PENDING',
  approved_by INT UNSIGNED NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  reviewed_at DATETIME NULL,
  CONSTRAINT fk_leaves_employee FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
  CONSTRAINT fk_leaves_approver FOREIGN KEY (approved_by) REFERENCES employees(id) ON DELETE SET NULL,
  INDEX idx_leaves_employee (employee_id),
  INDEX idx_leaves_status (status)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Performance
-- ------------------------------------------------------------
CREATE TABLE performance (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  employee_id INT UNSIGNED NOT NULL,
  period_month TINYINT UNSIGNED NOT NULL,
  period_year SMALLINT UNSIGNED NOT NULL,
  task_completion_rate DECIMAL(5,2) DEFAULT 0,
  attendance_score DECIMAL(5,2) DEFAULT 0,
  productivity_score DECIMAL(5,2) DEFAULT 0,
  late_percentage DECIMAL(5,2) DEFAULT 0,
  overall_rating DECIMAL(3,2) DEFAULT 0 COMMENT 'computed 0.00-5.00',
  calculated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_performance_employee FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
  UNIQUE KEY uq_performance_period (employee_id, period_year, period_month)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Notifications
-- ------------------------------------------------------------
CREATE TABLE notifications (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  type VARCHAR(50) NOT NULL COMMENT 'TASK_ASSIGNED, LEAVE_APPROVED, DEADLINE_REMINDER, PROJECT_UPDATED, EMPLOYEE_ADDED, SYSTEM_ALERT',
  title VARCHAR(150) NOT NULL,
  message VARCHAR(500),
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  metadata JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_notifications_user_unread (user_id, is_read)
) ENGINE=InnoDB;

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- Stored Procedures
-- ============================================================

-- Recalculate a project's progress as the average of its tasks' progress
CREATE PROCEDURE sp_recalculate_project_progress(IN p_project_id INT UNSIGNED)
BEGIN
  DECLARE avg_progress DECIMAL(5,2);
  SELECT AVG(progress_percent) INTO avg_progress FROM tasks WHERE project_id = p_project_id;
  UPDATE projects SET progress_percent = COALESCE(ROUND(avg_progress), 0) WHERE id = p_project_id;
END;

-- Recompute monthly performance scores for one employee
CREATE PROCEDURE sp_calculate_employee_performance(
  IN p_employee_id INT UNSIGNED,
  IN p_year SMALLINT,
  IN p_month TINYINT
)
BEGIN
  DECLARE v_task_total INT DEFAULT 0;
  DECLARE v_task_done INT DEFAULT 0;
  DECLARE v_completion_rate DECIMAL(5,2) DEFAULT 0;
  DECLARE v_days_total INT DEFAULT 0;
  DECLARE v_days_late INT DEFAULT 0;
  DECLARE v_attendance_score DECIMAL(5,2) DEFAULT 0;
  DECLARE v_late_percentage DECIMAL(5,2) DEFAULT 0;
  DECLARE v_overall DECIMAL(3,2) DEFAULT 0;

  SELECT COUNT(*), SUM(status = 'DONE') INTO v_task_total, v_task_done
  FROM tasks
  WHERE assigned_to = p_employee_id
    AND YEAR(updated_at) = p_year AND MONTH(updated_at) = p_month;

  SET v_completion_rate = IF(v_task_total = 0, 0, (v_task_done / v_task_total) * 100);

  SELECT COUNT(*), SUM(is_late) INTO v_days_total, v_days_late
  FROM attendance
  WHERE employee_id = p_employee_id
    AND YEAR(attendance_date) = p_year AND MONTH(attendance_date) = p_month;

  SET v_attendance_score = IF(v_days_total = 0, 0, ((v_days_total - v_days_late) / v_days_total) * 100);
  SET v_late_percentage = IF(v_days_total = 0, 0, (v_days_late / v_days_total) * 100);
  SET v_overall = ROUND(((v_completion_rate + v_attendance_score) / 200) * 5, 2);

  INSERT INTO performance (employee_id, period_month, period_year, task_completion_rate, attendance_score, productivity_score, late_percentage, overall_rating)
  VALUES (p_employee_id, p_month, p_year, v_completion_rate, v_attendance_score, v_completion_rate, v_late_percentage, v_overall)
  ON DUPLICATE KEY UPDATE
    task_completion_rate = v_completion_rate,
    attendance_score = v_attendance_score,
    productivity_score = v_completion_rate,
    late_percentage = v_late_percentage,
    overall_rating = v_overall,
    calculated_at = CURRENT_TIMESTAMP;
END;
