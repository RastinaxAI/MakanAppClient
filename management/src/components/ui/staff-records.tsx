'use client';
import { ChevronDown } from '@/components/ui/icons';
import { RecordLink } from './record-link';
import { EmptyState } from './states';
import { Value } from './data-view';
import { nested, type ListColumn, type Row } from './list-view';

export function recordIdentity(row: Row, index: number, href?: string) {
  return String(
    row.id ??
      row.assignmentId ??
      row.enrollmentId ??
      row.teacherAssignmentId ??
      row.membershipId ??
      row.conversationId ??
      row.orderId ??
      row.sourceId ??
      row.userId ??
      row.classId ??
      href?.split('?')[0].split('/').at(-1) ??
      index,
  );
}
export function StaffRecords({
  rows,
  columns,
  actions,
  selected,
  onSelect,
  emptyTitle,
  emptyDescription,
}: {
  rows: Row[];
  columns: ListColumn[];
  actions?: (row: Row) => React.ReactNode;
  selected?: string;
  onSelect?: (id: string) => void;
  emptyTitle: string;
  emptyDescription: string;
}) {
  if (!rows.length) return <EmptyState title={emptyTitle} description={emptyDescription} />;
  const first = columns[0],
    end =
      columns.find((column) => /^(status|state|priority|result|accountStatus)$/.test(column.key)) ??
      columns.at(-1);
  return (
    <div className="staff-records">
      {rows.map((row, index) => {
        const href = first?.link?.(row),
          id = recordIdentity(row, index, href);
        const value = nested(row, first.key),
          title = String(value ?? first.title);
        const subtitle =
          first.sub ?? columns.find((column) => column !== first && column !== end)?.key;
        const extraColumns = columns.filter(
          (column) =>
            (column !== first || /^[0-9a-f-]{36}$/i.test(title)) &&
            column !== end &&
            column.key !== subtitle,
        );
        const copy = (
          <span className="staff-row-copy">
            <strong>
              {first.render ? (
                first.render(row)
              ) : href && typeof value === 'string' && /^[0-9a-f-]{36}$/i.test(value) ? (
                <bdi dir="ltr">{value}</bdi>
              ) : (
                <Value value={value} name={first.key} />
              )}
            </strong>
            {subtitle && (
              <small>
                <Value value={nested(row, subtitle)} name={subtitle} />
              </small>
            )}
          </span>
        );
        return (
          <article
            className={'staff-record' + (selected === id ? ' selected' : '')}
            key={id}
            id={!href ? 'record-' + id : undefined}
            tabIndex={!href ? -1 : undefined}
          >
            <div className="staff-record-main">
              {onSelect ? (
                <button
                  className="staff-row-avatar"
                  aria-label={'انتخاب پروندهٔ ' + title}
                  aria-pressed={selected === id}
                  onClick={() => onSelect(id)}
                >
                  {/^[0-9a-f-]{36}$/i.test(title) ? first.title.slice(0, 1) : title.slice(0, 1)}
                </button>
              ) : (
                <span className="staff-row-avatar" aria-hidden="true">
                  {/^[0-9a-f-]{36}$/i.test(title) ? first.title.slice(0, 1) : title.slice(0, 1)}
                </span>
              )}
              {href ? (
                <RecordLink href={href} recordId={id} className="staff-record-link">
                  {copy}
                </RecordLink>
              ) : (
                copy
              )}
              {end && end !== first && (
                <span className="staff-row-end">
                  {end.render ? (
                    end.render(row)
                  ) : (
                    <Value value={nested(row, end.key)} name={end.key} />
                  )}
                </span>
              )}
            </div>
            {extraColumns.length > 0 && (
              <details className="staff-record-extra">
                <summary aria-label={'جزئیات ردیف ' + title}>
                  <ChevronDown size={16} />
                </summary>
                <dl>
                  {extraColumns.map((column) => (
                    <div key={column.key}>
                      <dt>{column.title}</dt>
                      <dd>
                        {column.render ? (
                          column.render(row)
                        ) : (
                          <Value value={nested(row, column.key)} name={column.key} />
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </details>
            )}
            {actions && <div className="staff-record-actions row-actions">{actions(row)}</div>}
          </article>
        );
      })}
    </div>
  );
}
