import nodemailer from 'nodemailer';
import { env } from '../config/env';
import { logger } from './logger';

const transporter = nodemailer.createTransport({
  host: env.mail.host,
  port: env.mail.port,
  secure: env.mail.port === 465,
  auth: env.mail.user ? { user: env.mail.user, pass: env.mail.pass } : undefined,
});

export async function sendMail(to: string, subject: string, html: string): Promise<void> {
  if (!env.mail.host) {
    logger.warn(`Mail not configured. Skipping email to ${to}: ${subject}`);
    return;
  }
  try {
    await transporter.sendMail({ from: env.mail.from, to, subject, html });
  } catch (err) {
    // Email delivery is best-effort; a misconfigured SMTP account must not fail the calling flow.
    logger.error(`Failed to send email to ${to}: ${subject}`, { error: (err as Error).message });
  }
}

export function verificationEmailTemplate(name: string, link: string): string {
  return `<p>Hi ${name},</p><p>Please verify your WorkFlowX account by clicking the link below:</p><p><a href="${link}">Verify Email</a></p>`;
}

export function resetPasswordEmailTemplate(name: string, link: string): string {
  return `<p>Hi ${name},</p><p>You requested a password reset. Click below to set a new password (valid 1 hour):</p><p><a href="${link}">Reset Password</a></p>`;
}
