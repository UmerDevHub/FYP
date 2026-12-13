import { Bell, ChevronRight } from 'lucide-react';
import { Link } from 'react-router';
import LoadingText from '../../components/LoadingText.jsx';
import { EmptyBox } from '../../components/site/parts.jsx';
import { formatDateTime } from '../../lib/format.js';
import { useMarkAllRead, useMarkNotificationRead, useNotifications } from './accountHooks.js';
import { AccountHeading } from './MyAccountShell.jsx';

// Opening a notification marks it read: through its link if it has one, or by clicking it.
function NotificationRow({ notification }) {
  const markRead = useMarkNotificationRead();
  const isNew = !notification.isRead;

  function handleOpen() {
    if (isNew) markRead.mutate(notification.id);
  }

  const classes = `flex w-full items-center gap-4 px-5 py-4 text-left max-sm:gap-3 max-sm:px-4 ${
    isNew ? 'bg-plate-tint/50' : ''
  }`;
  const content = (
    <>
      <span
        aria-hidden="true"
        className={`flex size-10 shrink-0 items-center justify-center rounded-full ${
          isNew ? 'bg-plate text-white' : 'bg-paper text-muted'
        }`}
      >
        <Bell className="size-5" strokeWidth={1.75} />
      </span>
      <span className="min-w-0 flex-1">
        <span className={`block font-heading text-[16px] text-petrol ${isNew ? 'font-bold' : ''}`}>
          {notification.title}
          {isNew && <span className="sr-only"> (new)</span>}
        </span>
        <span className="mt-0.5 block">{notification.message}</span>
        <span className="mt-1 block text-[12px] text-muted">
          {formatDateTime(notification.createdAt)}
        </span>
      </span>
      {notification.link && (
        <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-muted" />
      )}
    </>
  );

  if (notification.link) {
    return (
      <Link to={notification.link} onClick={handleOpen} className={`${classes} hover:bg-paper`}>
        {content}
      </Link>
    );
  }
  if (isNew) {
    return (
      <button
        type="button"
        onClick={handleOpen}
        className={`${classes} cursor-pointer hover:bg-paper`}
      >
        {content}
      </button>
    );
  }
  return <div className={classes}>{content}</div>;
}

// FR-NT-01: the customer's own notifications, unread first (the server sorts them).
export default function MyNotificationsPage() {
  const notifications = useNotifications();
  const markAllRead = useMarkAllRead();
  const hasUnread = notifications.data?.some((notification) => !notification.isRead);

  return (
    <>
      <title>Notifications | AK Motors</title>
      <AccountHeading title="My Notifications">
        {hasUnread && (
          <button
            type="button"
            disabled={markAllRead.isPending}
            onClick={() => markAllRead.mutate()}
            className="site-btn site-btn-outline min-h-9 text-[14px]"
          >
            Mark All as Read
          </button>
        )}
      </AccountHeading>

      {notifications.isPending && <LoadingText>Loading your notifications.</LoadingText>}
      {notifications.isError && (
        <EmptyBox message="We could not load your notifications.">
          <button
            type="button"
            onClick={() => notifications.refetch()}
            className="site-btn site-btn-accent"
          >
            Try Again
          </button>
        </EmptyBox>
      )}
      {notifications.data?.length === 0 && <EmptyBox message="No notifications found." />}
      {notifications.data?.length > 0 && (
        <ul className="site-box divide-y divide-line">
          {notifications.data.map((notification) => (
            <li key={notification.id}>
              <NotificationRow notification={notification} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
