import { CheckIcon } from '@phosphor-icons/react';
import { Link } from 'react-router';
import { TableEmpty, TableError, TableSkeleton } from '../../components/staff/DataTable.jsx';
import IconTile from '../../components/staff/IconTile.jsx';
import Section from '../../components/staff/Section.jsx';
import { Badge } from '../../components/ui.jsx';

// items: [{ key, title, detail, tag, badge, to, Icon, tone }]. tag: a quiet word or a time. badge: a status.
export default function TaskList({
  title,
  text,
  Icon,
  tone,
  queries,
  items,
  empty,
  action,
  className,
}) {
  const failed = queries.find((query) => query.isError);
  const isPending = !failed && queries.some((query) => query.isPending);
  const isReady = !failed && !isPending;

  return (
    <Section
      title={title}
      text={text}
      Icon={Icon}
      tone={tone}
      actions={action}
      className={className}
      isFlush
    >
      {isPending && <TableSkeleton label="Loading." />}
      {failed && <TableError message={failed.error.message} onRetry={failed.refetch} />}
      {isReady && items.length === 0 && <TableEmpty Icon={CheckIcon} message={empty} />}
      {isReady && items.length > 0 && (
        <ul className="px-5 pb-1.5">
          {items.map((item) => (
            <li
              key={item.key}
              className="flex min-h-14 items-center gap-3 border-b border-line py-2.5 last:border-b-0"
            >
              <IconTile Icon={item.Icon} tone={item.tone} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  {item.to ? (
                    <Link to={item.to} className="ws-link">
                      {item.title}
                    </Link>
                  ) : (
                    <span className="font-medium text-petrol">{item.title}</span>
                  )}
                  {item.tag && (
                    <span className="text-(length:--ws-note) text-muted">{item.tag}</span>
                  )}
                </div>
                <p className="text-(length:--ws-note) break-words text-muted">{item.detail}</p>
              </div>
              {item.badge && <Badge tone={item.tone}>{item.badge}</Badge>}
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
