import { idParamSchema } from '@v360/shared/schemas';
import { Router } from 'express';
import { db } from '../../config/db.js';
import { ApiError } from '../../lib/ApiError.js';
import { authenticate } from '../../middleware/authenticate.js';
import { validate } from '../../middleware/validate.js';

export const notificationsRouter = Router();

const NOTIFICATION_COLUMNS = ['id', 'title', 'message', 'link', 'isRead', 'createdAt'];

async function getUnreadCount(userId) {
  const row = await db('notifications')
    .where({ userId: userId, isRead: false })
    .count('id as total')
    .first();

  return row.total;
}

notificationsRouter.get('/', authenticate, async (req, res) => {
  const notifications = await db('notifications')
    .select(NOTIFICATION_COLUMNS)
    .where({ userId: req.user.id })
    .orderBy([{ column: 'isRead' }, { column: 'createdAt', order: 'desc' }]);

  res.json({ data: notifications });
});

notificationsRouter.get('/unread-count', authenticate, async (req, res) => {
  const unreadCount = await getUnreadCount(req.user.id);
  res.json({ data: { unreadCount: unreadCount } });
});

notificationsRouter.patch('/read-all', authenticate, async (req, res) => {
  await db('notifications').where({ userId: req.user.id, isRead: false }).update({ isRead: true });
  const unreadCount = await getUnreadCount(req.user.id);
  res.json({ data: { unreadCount: unreadCount } });
});

notificationsRouter.patch(
  '/:id/read',
  authenticate,
  validate(idParamSchema, 'params'),
  async (req, res) => {
    const [notification] = await db('notifications')
      .where({ id: req.valid.params.id, userId: req.user.id })
      .update({ isRead: true })
      .returning(NOTIFICATION_COLUMNS);

    if (!notification) {
      throw new ApiError(404, 'This notification does not exist.');
    }

    res.json({ data: notification });
  },
);
