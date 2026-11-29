import { ApiError } from '../../lib/ApiError.js';
import {
  countUnreadOfUser,
  findNotificationsOfUser,
  markAllOfUserRead,
  markNotificationOfUserRead,
} from './notifications.repository.js';

export function listMyNotifications(userId) {
  return findNotificationsOfUser(userId);
}

// FR-NT-01: the number beside the menu link.
export async function countMyUnread(userId) {
  return { unreadCount: await countUnreadOfUser(userId) };
}

export async function markAllMineRead(userId) {
  await markAllOfUserRead(userId);
  return countMyUnread(userId);
}

// Someone else's notification answers 404, not 403, so nobody learns that it exists.
export async function markMyNotificationRead(notificationId, userId) {
  const notification = await markNotificationOfUserRead(notificationId, userId);
  if (!notification) throw new ApiError(404, 'This notification does not exist.');
  return notification;
}
