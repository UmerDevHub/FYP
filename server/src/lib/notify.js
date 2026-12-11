import { db } from '../config/db.js';
import { sendEmail } from './mailer.js';

export async function notify({ user, title, message, link = null, isEmailNeeded = false }) {
  await db('notifications').insert({
    userId: user.id,
    title: title,
    message: message,
    link: link,
  });

  if (isEmailNeeded) {
    // Email failure is logged so it never blocks the main request
    try {
      await sendEmail({ to: user.email, subject: title, text: message });
    } catch (error) {
      console.error('An e-mail could not be sent.', error);
    }
  }
}
