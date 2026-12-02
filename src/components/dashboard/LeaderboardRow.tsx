export interface TeamRowItem {
  id: string | number;
  name: string;
  group: string;
  hoursWorked: number;
  score: number;
}

interface LeaderboardRowProps {
  item: TeamRowItem;
  rank: number;
  isCurrentUser?: boolean;
}

export function LeaderboardRow({ item, rank, isCurrentUser = false }: LeaderboardRowProps) {
  const initials = item.name
    .split(' ')
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase();

  return (
    <tr
      className={`hover:bg-surface-container-low transition-colors group cursor-pointer ${
        isCurrentUser ? 'bg-primary/5' : ''
      }`}
    >
      <td
        className={`py-4 px-3 sm:px-6 text-headline-md text-center ${
          isCurrentUser ? 'text-primary font-bold' : 'text-on-surface-variant'
        }`}
      >
        {rank}
      </td>
      <td className="py-4 px-3 sm:px-6">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="w-10 h-10 shrink-0 rounded-full bg-tertiary-container flex items-center justify-center font-bold text-on-tertiary-container text-xs">
            {initials}
          </div>
          <span
            className={`text-body-md ${
              isCurrentUser ? 'text-primary font-bold' : 'text-on-background font-medium'
            }`}
          >
            {item.name}
            {isCurrentUser ? ' (Ваша команда)' : ''}
          </span>
        </div>
      </td>
      <td className="py-4 px-3 sm:px-6 text-body-md text-on-surface-variant hidden sm:table-cell">
        {item.group}
      </td>
      <td className="py-4 px-3 sm:px-6 text-body-md text-on-surface-variant hidden md:table-cell text-right">
        {item.hoursWorked}
      </td>
      <td className="py-4 px-3 sm:px-6 text-label-md text-primary font-bold text-right">
        {item.score}
      </td>
    </tr>
  );
}