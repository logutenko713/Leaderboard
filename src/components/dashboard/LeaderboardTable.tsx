import type { TeamRowItem } from './LeaderboardRow';
import { LeaderboardRow } from './LeaderboardRow';

interface LeaderboardTableProps {
  items: TeamRowItem[];
  startRank: number;
}

export function LeaderboardTable({ items, startRank }: LeaderboardTableProps) {
  return (
    <div className="rounded-lg overflow-hidden border border-outline-variant bg-surface-container-lowest shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-surface border-b border-outline-variant">
              <th className="py-4 px-3 sm:px-6 text-label-md text-on-surface-variant font-semibold tracking-wider w-16 text-center">
                МЕСТО
              </th>
              <th className="py-4 px-3 sm:px-6 text-label-md text-on-surface-variant font-semibold tracking-wider">
                КОМАНДА
              </th>
              <th className="py-4 px-3 sm:px-6 text-label-md text-on-surface-variant font-semibold tracking-wider hidden sm:table-cell">
                НАПРАВЛЕНИЕ
              </th>
              <th className="py-4 px-3 sm:px-6 text-label-md text-on-surface-variant font-semibold tracking-wider hidden md:table-cell text-right">
                ЧАСЫ
              </th>
              <th className="py-4 px-3 sm:px-6 text-label-md text-on-surface-variant font-semibold tracking-wider text-right whitespace-nowrap">
                БАЛЛ
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/50">
            {items.map((item, index) => (
              <LeaderboardRow
                key={item.id}
                item={item}
                rank={startRank + index}
                isCurrentUser={index === 0}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}