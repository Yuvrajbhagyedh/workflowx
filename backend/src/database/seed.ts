import fs from 'fs';
import path from 'path';
import mysql from 'mysql2/promise';
import { hashPassword } from '../utils/password';
import { env } from '../config/env';
import { logger } from '../utils/logger';

async function seed() {
  const connection = await mysql.createConnection({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    database: env.db.database,
    multipleStatements: true,
  });

  let sql = fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf-8');
  const adminHash = await hashPassword('Admin@12345');
  sql = sql.replace(
    /'\$2b\$12\$Vw0kV4tQ8jvKQ6rqgXh1XO1Yqg0o2GZ0e5b8r9t8aFhq8e9hY1g0u'/,
    `'${adminHash}'`
  );

  await connection.query(sql);
  logger.info('Seed data inserted. Default admin: admin@workflowx.com / Admin@12345');
  await connection.end();
}

seed().catch((err) => {
  logger.error('Seeding failed', { error: err.message });
  process.exit(1);
});
