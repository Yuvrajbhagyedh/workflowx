# WorkFlowX — Entity Relationship Diagram

```mermaid
erDiagram
  ROLES ||--o{ ROLE_PERMISSIONS : has
  PERMISSIONS ||--o{ ROLE_PERMISSIONS : grants
  USERS ||--o{ SESSIONS : opens
  USERS ||--|| EMPLOYEES : "is a"
  DEPARTMENTS ||--o{ EMPLOYEES : contains
  EMPLOYEES ||--o{ EMPLOYEES : manages
  EMPLOYEES ||--o{ SALARY : earns
  EMPLOYEES ||--o{ EMPLOYEE_SKILLS : has
  SKILLS ||--o{ EMPLOYEE_SKILLS : tagged
  EMPLOYEES ||--o{ PROJECTS : manages
  PROJECTS ||--o{ PROJECT_MEMBERS : includes
  EMPLOYEES ||--o{ PROJECT_MEMBERS : assigned
  PROJECTS ||--o{ MILESTONES : has
  PROJECTS ||--o{ TASKS : contains
  EMPLOYEES ||--o{ TASKS : "assigned to"
  TASKS ||--o{ TASK_HISTORY : tracks
  TASKS ||--o{ DEADLINE_EXTENSION_REQUESTS : requests
  EMPLOYEES ||--o{ ATTENDANCE : records
  EMPLOYEES ||--o{ LEAVES : applies
  EMPLOYEES ||--o{ LEAVE_BALANCES : tracks
  EMPLOYEES ||--o{ PERFORMANCE : scored
  USERS ||--o{ NOTIFICATIONS : receives
  USERS ||--o{ AUDIT_LOGS : triggers
  EMPLOYEES ||--o{ COMMENTS : writes
  EMPLOYEES ||--o{ FILES : uploads
  EMPLOYEES ||--o{ ACTIVITY_LOGS : performs
```

Full DDL: [schema.sql](../backend/src/database/schema.sql)
