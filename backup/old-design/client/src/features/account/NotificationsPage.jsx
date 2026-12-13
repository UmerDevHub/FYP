import {
  AlertTriangle,
  Bell,
  CarFront,
  Check,
  ChevronRight,
  Info,
  Megaphone,
  Wrench,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { EmptyState } from '../../components/feedback.jsx';
import LoadingText from '../../components/LoadingText.jsx';
import { Spinner } from '../../components/ui.jsx';
import { formatDate, formatDateTime, formatTime } from '../../lib/format.js';
import { useMarkAllRead, useMarkNotificationRead, useNotifications } from './accountHooks.js';
import { TAB_LIST, tabClass } from '../../components/tabs.js';

const SKELETON_ROWS = [1, 2, 3, 4, 5];

// The icon says what the message is about; the colour stays calm except for bad news.
function pickNotificationLook(notification) {
  const text = `${notification.title ?? ''} ${notification.message ?? ''}`.toLowerCase();
  const plain = 'bg-petrol-tint text-petrol';
  if (text.includes('not accepted') || text.includes('reject') || text.includes('cancel')) {
    return { Icon: X, circle: 'bg-fail/10 text-fail' };
  }
  if (text.includes('accepted') || text.includes('approved') || text.includes('confirmed')) {
    return { Icon: Check, circle: 'bg-pass/10 text-pass' };
  }
  if (text.includes('arrived') || text.includes('received'))
    return { Icon: CarFront, circle: plain };
  if (text.includes('inspect') || text.includes('repair')) return { Icon: Wrench, circle: plain };
  if (text.includes('stock') || text.includes('new car')) return { Icon: Megaphone, circle: plain };
  return { Icon: Info, circle: plain };
}

function NotificationContent({ notification, showChevron }) {
  const { Icon, circle } = pickNotificationLook(notification);

  return (
    <div className="flex items-start gap-3.5 sm:items-center">
      <span
        aria-hidden="true"
        className={`inline-flex size-10 shrink-0 items-center justify-center rounded-full ${circle}`}
      >
        <Icon className="size-5" />
      </span>

      <div className="min-w-0 flex-1 sm:flex sm:items-center sm:justify-between sm:gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`text-[15px] leading-snug text-petrol ${
                notification.isRead ? 'font-medium' : 'font-bold'
              }`}
            >
              {notification.title}
            </span>
            {!notification.isRead && (
              <span className="size-2 rounded-full bg-plate">
                <span className="sr-only">New</span>
              </span>
            )}
          </div>
          <p className="mt-0.5 text-[13.5px] leading-snug text-muted">{notification.message}</p>
        </div>

        <div className="mt-1.5 flex shrink-0 items-center gap-2 text-[12px] font-medium text-muted tabular-nums sm:mt-0">
          <time dateTime={notification.createdAt} title={formatDateTime(notification.createdAt)}>
            {formatTime(notification.createdAt)}
          </time>
          {showChevron && <ChevronRight aria-hidden="true" className="size-4 text-petrol/75" />}
        </div>
      </div>
    </div>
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

  const rowSurface = notification.isRead
    ? 'bg-white hover:bg-paper'
    : 'bg-plate-tint/50 hover:bg-plate-tint';
  const baseClasses = `block w-full px-4 py-4 text-left transition-colors sm:px-5 ${rowSurface}`;

  if (notification.link) {
    return (
      <Link to={notification.link} onClick={markAsRead} className={baseClasses}>
        <NotificationContent notification={notification} showChevron />
      </Link>
    );
  }

  if (!notification.isRead) {
    return (
      <button type="button" onClick={markAsRead} className={`${baseClasses} cursor-pointer`}>
        <NotificationContent notification={notification} showChevron={false} />
      </button>
    );
  }

  return (
    <div className={baseClasses}>
      <NotificationContent notification={notification} showChevron={false} />
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="mt-5">
      <LoadingText>Loading your notifications.</LoadingText>
      <div className="mt-2 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
        {SKELETON_ROWS.map((row) => (
          <div key={row} className="flex items-center gap-3.5 px-5 py-4">
            <div className="size-10 shrink-0 animate-pulse rounded-full bg-petrol-tint motion-reduce:animate-none" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-56 animate-pulse rounded bg-petrol-tint motion-reduce:animate-none" />
              <div className="h-3.5 w-72 max-w-full animate-pulse rounded bg-paper motion-reduce:animate-none" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function NotificationList({ notifications }) {
  const [unreadOnly, setUnreadOnly] = useState(false);
  const unread = notifications.filter((item) => !item.isRead);
  const shown = unreadOnly ? unread : notifications;

  // One group for each day, in the order the server sent them.
  const days = new Map();
  for (const item of shown) {
    const day = formatDate(item.createdAt);
    days.set(day, [...(days.get(day) ?? []), item]);
  }

  const tabs = [
    { label: 'All', count: notifications.length, value: false },
    { label: 'Unread', count: unread.length, value: true },
  ];

  return (
    <>
      <div role="group" aria-label="Show" className={`mt-5 ${TAB_LIST}`}>
        {tabs.map((tab) => (
          <button
            key={tab.label}
            type="button"
            aria-pressed={unreadOnly === tab.value}
            onClick={() => setUnreadOnly(tab.value)}
            className={tabClass(unreadOnly === tab.value)}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      {shown.length === 0 && (
        <p className="py-10 text-center text-muted">You have read everything.</p>
      )}

      {[...days].map(([day, items]) => (
        <section key={day} className="mt-6">
          <h2 className="mb-2 text-[13px] font-semibold text-muted">{day}</h2>
          <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-white">
            {items.map((notification) => (
              <li key={notification.id}>
                <NotificationRow notification={notification} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}

// FR-NT-01: the user's own notifications, unread first (the server sorts them).
export default function NotificationsPage() {
  const notifications = useNotifications();
  const markAllRead = useMarkAllRead();
  const hasUnread = notifications.data?.some((notification) => !notification.isRead);

  return (
    <div className="ui-page mx-auto w-full max-w-5xl">
      <title>Notifications | AK Motors</title>

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <h1 className="font-heading text-[28px] leading-tight font-extrabold tracking-tight text-petrol sm:text-[34px]">
          Notifications
        </h1>

        {hasUnread && (
          <button
            type="button"
            disabled={markAllRead.isPending}
            aria-busy={markAllRead.isPending}
            onClick={() => markAllRead.mutate()}
            className="inline-flex min-h-target cursor-pointer items-center justify-center gap-2 rounded-lg border border-line bg-white px-4 text-[13.5px] font-semibold text-petrol transition-colors hover:bg-paper disabled:cursor-not-allowed disabled:opacity-65"
          >
            {markAllRead.isPending && <Spinner />}
            Mark all as read
          </button>
        )}
      </div>

      {notifications.isPending && <LoadingSkeleton />}

      {notifications.isError && (
        <div
          role="alert"
          className="mt-6 flex flex-col items-center rounded-2xl border border-line bg-white px-6 py-12 text-center shadow-2xs"
        >
          <div className="flex size-12 items-center justify-center rounded-full bg-fail/10 text-fail">
            <AlertTriangle aria-hidden="true" className="size-6" />
          </div>
          <p className="mt-3 font-heading text-[18px] font-bold text-petrol">
            We could not load your notifications.
          </p>
          <button
            type="button"
            onClick={() => notifications.refetch()}
            className="mt-4 inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg bg-plate px-5 font-heading text-[14px] font-bold text-white transition-[background-color,color,filter,scale] hover:brightness-95"
          >
            Try again
          </button>
        </div>
      )}

      {notifications.isSuccess && notifications.data.length === 0 && (
        <EmptyState
          icon={Bell}
          message="No notifications yet. When something needs your attention, it shows up here."
        />
      )}

      {notifications.isSuccess && notifications.data.length > 0 && (
        <NotificationList notifications={notifications.data} />
      )}
    </div>
  );
}
