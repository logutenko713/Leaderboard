import { PodiumCard } from './dashboard/PodiumCard';
import type { PodiumItem } from './dashboard/PodiumCard';

interface PodiumProps {
  items: PodiumItem[];
}

export function Podium({ items }: PodiumProps) {
  if (!items || items.length < 3) {
    return null;
  }

  const [first, second, third] = items;

  return (
    <div className="mb-16 relative pt-32">
      <div className="flex justify-center items-end gap-4 md:gap-8 max-w-3xl mx-auto h-64">
        <PodiumCard item={second} place={2} />
        <PodiumCard item={first} place={1} />
        <PodiumCard item={third} place={3} />
      </div>
    </div>
  );
}