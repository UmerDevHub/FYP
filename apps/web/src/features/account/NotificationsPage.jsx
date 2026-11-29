import { Link } from 'react-router';
import LoadError from '../../components/LoadError.jsx';
import LoadingText from '../../components/LoadingText.jsx';
import { EmptyState } from '../../components/feedback.jsx';
import { Badge, Button } from '../../components/ui.jsx';
import { formatDateTime } from '../../lib/format.js';
import { useMarkAllRead, useMarkNotificationRead, useNotifications } from './accountHooks.js';

const ROW_CLASSES = 'block w-full py-4 text-left';

function NotificationText({ notification }) {
  return (
    <>
      <span className="flex flex-wrap items-center gap-2">
        <span className={notification.isRead ? '' : 'font-semibold'}>{notification.title}</span>
        {!notification.isRead && <Badge tone="info">New</Badge>}
      </span>
      <span className="mt-1 block">{notification.message}</span>
      <span className="mt-1 block text-small text-muted">
        {formatDateTime(notification.createdAt)}
      </span>
    </>
  );
}

// Opening a notification marks it read: through its link if it has one, or by clicking it.
function NotificationRow({ notification }) {
  const markRead = useMarkNotificationRead();
  function markAsRead() {
    if (!notification.isRead) {
      markRead.mutate(notification.id);
    }
  }

  if (notification.link) {
    return (
      <Link to={notification.link} onClick={markAsRead} className={ROW_CLASSES}>
        <NotificationText notification={notification} />
      </Link>
    );
  }
  if (!notification.isRead) {
    return (
      <button type="button" onClick={markAsRead} className={ROW_CLASSES}>
        <NotificationText notification={notification} />
      </button>
    );
  }
  return (
    <div className={ROW_CLASSES}>
      <NotificationText notification={notification} />
    </div>
  );
}

// FR-NT-01: the user's own notifications, unread first (the server sorts them).
export default function NotificationsPage() {
  const notifications = useNotifications();
  const markAllRead = useMarkAllRead();
  const hasUnread = notifications.data?.some((notification) => !notification.isRead);

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-title">Notifications</h1>
        {hasUnread && (
          <Button
            variant="secondary"
            isBusy={markAllRead.isPending}
            onClick={() => markAllRead.mutate()}
          >
            Mark all as read
          </Button>
        )}
      </div>
      {notifications.isPending && <LoadingText>Loading your notifications.</LoadingText>}
      {notifications.isError && (
        <LoadError
          message="We could not load your notifications."
          onRetry={notifications.refetch}
        />
      )}
      {notifications.isSuccess && notifications.data.length === 0 && (
        <div className="mt-6">
          <EmptyState message="No notifications yet." />
        </div>
      )}
      {notifications.isSuccess && notifications.data.length > 0 && (
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {notifications.data.map((notification) => (
            <li key={notification.id}>
              <NotificationRow notification={notification} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
