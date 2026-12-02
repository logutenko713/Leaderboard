export interface TeamResultRow {
  rank: number;
  teamId: string;
  teamTitle: string;
  roomName: string;
  order: number;
  expertScores: Record<string, number | null>;
  averageScore: number | null;
  isAbsent: boolean;
}

export interface EventResultsData {
  eventId: string;
  eventTitle: string;
  scoresheetTitle: string;
  maxScore: number;
  isClosed: boolean;
  isPublished: boolean;
  publishedAt?: string;
  rooms: string[];
  experts: { id: string; name: string }[];
  rows: TeamResultRow[];
}