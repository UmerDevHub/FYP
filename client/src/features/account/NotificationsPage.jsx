import { CaretRightIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import { Link } from 'react-router';
import { TableEmpty, TableError, TableSkeleton } from '../../components/staff/DataTable.jsx';
import { notificationLook } from '../../components/staff/eventLooks.js';
import IconTile from '../../components/staff/IconTile.jsx';
import PageHeader from '../../components/staff/PageHeader.jsx';
import ViewTabs from '../../components/staff/ViewTabs.jsx';
import { formatDate, formatDateTime, formatTime } from '../../lib/format.js';
import { useMarkAllRead, useMarkNotificationRead, useNotifications } from './accountHooks.js';

const ROW = 'flex w-full items-start gap-3 px-5 py-3 text-left -outline-offset-2!';

function NotificationContent({ notification }) {
  const { title, message, createdAt, isRead, link } = notification;
  const { Icon, tone } = notificationLook(notification);
  return (
    <>
      <IconTile Icon={Icon} tone={isRead ? 'neutral' : tone} />
      <span className="min-w-0 flex-1">
        <span className={isRead ? 'text-ink' : 'font-semibold text-petrol'}>
          {!isRead && <span className="sr-only">New: </span>}
          {title}
          {!isRead && (
            <span
              aria-hidden="true"
              className="ml-2 inline-block size-2 rounded-full bg-plate align-middle"
            />
          )}
        </span>
        <span className="block text-(length:--ws-note) break-words text-muted">{message}</span>
      </span>
      <time
        dateTime={createdAt}
        title={formatDateTime(createdAt)}
        className="shrink-0 text-(length:--ws-note) text-muted tabular-nums"
      >
        {formatTime(createdAt)}
      </time>
      <CaretRightIcon
        weight="bold"
        aria-hidden="true"
        className={`mt-0.5 size-4 shrink-0 text-muted ${link ? '' : 'invisible'}`}
      />
    </>
  );
}

function NotificationRow({ notification }) {
  const markRead = useMarkNotificationRead();
  const content = <NotificationContent notification={notification} />;

  function markAsRead() {
    if (!notification.isRead) markRead.mutate(notification.id);
  }

  if (notification.link) {
    return (
      <Link to={notification.link} onClick={markAsRead} className={`${ROW} hover:bg-paper`}>
        {content}
      </Link>
    );
  }
  if (!notification.isRead) {
    return (
      <button type="button" onClick={markAsRead} className={`${ROW} cursor-pointer hover:bg-paper`}>
        {content}
      </button>
    );
  }
  return <div className={ROW}>{content}</div>;
}

function groupByDay(notifications) {
  const days = [];
  for (const item of notifications) {
    const day = formatDate(item.createdAt);
    let group = days.find((existing) => existing.day === day);
    if (!group) {
      group = { day, items: [] };
      days.push(group);
    }
    group.items.push(item);
  }
  return days;
}

export default function NotificationsPage() {
  const query = useNotifications();
  const markAllRead = useMarkAllRead();
  const [view, setView] = useState('all');
  const all = query.data ?? [];
  const unread = all.filter((item) => !item.isRead);
  const shown = view === 'unread' ? unread : all;

  return (
    <div>
      <title>Notifications | AK Motors</title>
      <PageHeader
        title="Notifications"
        text="What changed in the work that concerns you"
        actions={
          unread.length > 0 && (
            <button
              type="button"
              disabled={markAllRead.isPending}
              onClick={() => markAllRead.mutate()}
              className="ws-button min-h-target!"
            >
              Mark all as read
            </button>
          )
        }
      />

      <div className="ws-card max-w-4xl overflow-hidden">
        {query.isPending && <TableSkeleton label="Loading your notifications." />}
        {query.isError && <TableError message={query.error.message} onRetry={query.refetch} />}
        {query.isSuccess && (
          <>
            <ViewTabs
              label="Notifications to show"
              current={view}
              onChoose={setView}
              views={[
                { id: 'all', label: 'All', count: all.length },
                { id: 'unread', label: 'Unread', count: unread.length },
              ]}
            />
            {shown.length === 0 && (
              <TableEmpty
                message={all.length === 0 ? 'No notifications yet.' : 'You have read everything.'}
              />
            )}
            {groupByDay(shown).map(({ day, items }) => (
              <section key={day} className="border-b border-line last:border-b-0">
                <h2 className="border-b border-line bg-paper px-5 py-1.5 text-(length:--ws-note) font-medium text-muted">
                  {day}
                </h2>
                <ul className="ws-rows">
                  {items.map((item) => (
                    <li key={item.id}>
                      <NotificationRow notification={item} />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
