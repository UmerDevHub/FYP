import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

export const sentEmails = [];

let transporter = null;

if (env.smtp) {
  let authConfig = undefined;
  if (env.smtp.user) {
    authConfig = {
      user: env.smtp.user,
      pass: env.smtp.password,
    };
  }

  let isSecure = false;
  if (env.smtp.port === 465) {
    isSecure = true;
  }

  transporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: isSecure,
    auth: authConfig,
  });
}

export async function sendEmail({ to, subject, text }) {
  if (transporter) {
    await transporter.sendMail({
      from: env.smtp.from,
      to: to,
      subject: subject,
      text: text,
    });
    return;
  }

  sentEmails.push({ to, subject, text });

  // In development without SMTP, print the email to the console
  if (env.nodeEnv === 'development') {
    console.log(`
[e-mail] To: ${to}
Subject: ${subject}
${text}
`);
  }
}
