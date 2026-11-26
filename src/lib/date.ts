import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

export function formatRelativeTime(dateInput?: string): string {
  if (!dateInput) return 'Just now';
  const target = dayjs(dateInput);
  if (!target.isValid()) return 'Just now';

  const diffSec = Math.max(1, dayjs().diff(target, 'second'));
  if (diffSec < 60) return '1 Minutes Ago';

  const diffMin = dayjs().diff(target, 'minute');
  if (diffMin < 60) return `${diffMin} ${diffMin === 1 ? 'Minute' : 'Minutes'} Ago`;

  const diffHour = dayjs().diff(target, 'hour');
  if (diffHour < 24) return `${diffHour} ${diffHour === 1 ? 'Hour' : 'Hours'} Ago`;

  const diffDay = dayjs().diff(target, 'day');
  if (diffDay < 7) return `${diffDay} ${diffDay === 1 ? 'Day' : 'Days'} Ago`;

  return target.format('MMM D, YYYY');
}
