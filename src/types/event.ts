export type EventKind = 'predefense' | 'defense';
export type EventStatus = 'draft' | 'scoring' | 'closed';
export type TeamPerformanceStatus = 'completed' | 'absent' | 'in_progress' | 'pending';

export interface EventTeam {
  id: string;
  order: number;
  teamId: string;
  title: string;
  status: TeamPerformanceStatus;
}

export interface EventExpert {
  id: string;
  fullName: string;
  initials: string;
  department?: string;
  scoredCount: number;
  totalCount: number;
}

export interface EventRoom {
  id: string;
  name: string;
  teams: EventTeam[];
  experts: EventExpert[];
  scoredCount: number;
  scoreTotal: number;
}

export interface FacultyEvent {
  id: string;
  title: string;
  kind: EventKind;
  date: string;
  status: EventStatus;
  roomCount: number;
  teamCount: number;
  scoredCount: number;
  scoreTotal: number;
  scoresheetId: string | null;
  scoresheetTitle: string | null;
  scoresheetCriteriaCount?: number;
  scoresheetMaxScore?: number;
}

export interface FacultyEventDetail extends FacultyEvent {
  rooms: EventRoom[];
}

export interface ExcelImportRow {
  rowNumber: number;
  room: string;
  order: number;
  teamId: string;
  teamTitle: string;
  error?: string;
}