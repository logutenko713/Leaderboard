import { mockEvents } from '../data/mockEvents';
import type {
  EventExpert,
  EventKind,
  EventRoom,
  FacultyEvent,
  FacultyEventDetail,
  TeamPerformanceStatus,
} from '../types/event';
import type { EventResultsData, TeamResultRow } from '../types/results';

export const mockAvailableExperts = [
  { id: 'exp-1', fullName: 'Петрова Анна Сергеевна', initials: 'ПА', department: 'Отделение ИТ' },
  { id: 'exp-2', fullName: 'Козлов Дмитрий Викторович', initials: 'КД', department: 'Отделение ИТ' },
  { id: 'exp-3', fullName: 'Смирнова Елена Игоревна', initials: 'СЕ', department: 'Отделение электроники' },
  { id: 'exp-4', fullName: 'Сидоров Павел Игоревич', initials: 'СП', department: 'Отделение ИТ' },
  { id: 'exp-5', fullName: 'Сидорова Мария Олеговна', initials: 'СМ', department: 'Отделение электроники' },
  { id: 'exp-6', fullName: 'Иванов Алексей Николаевич', initials: 'ИА', department: 'Отделение ИТ' },
];

let events: FacultyEvent[] = [
  {
    id: 'event-1',
    title: 'Предзащита, осень 2026',
    kind: 'predefense',
    date: '2026-10-20',
    status: 'scoring',
    roomCount: 3,
    teamCount: 24,
    scoredCount: 41,
    scoreTotal: 61,
    scoresheetId: 'sheet-1',
    scoresheetTitle: 'Предзащита ИТ, базовый',
    scoresheetCriteriaCount: 4,
    scoresheetMaxScore: 8,
  },
  ...mockEvents.filter((e) => e.id !== 'event-1'),
];

let eventRoomsMap: Record<string, EventRoom[]> = {
  'event-1': [
    {
      id: 'room-301',
      name: 'ауд. 301',
      scoredCount: 16,
      scoreTotal: 21,
      teams: [
        { id: 't-1', order: 1, teamId: 'T-1031', title: 'Система бронирования аудиторий · весна 2026', status: 'completed' },
        { id: 't-2', order: 2, teamId: 'T-1042', title: 'Чат-бот приёмной комиссии · весна 2026', status: 'completed' },
        { id: 't-3', order: 3, teamId: 'T-1055', title: 'Автоматизированная система графиков · весна 2026', status: 'completed' },
        { id: 't-4', order: 4, teamId: 'T-1064', title: 'Трекер посещаемости занятий · весна 2026', status: 'absent' },
        { id: 't-5', order: 5, teamId: 'T-1078', title: 'Платформа поиска стажировок · весна 2026', status: 'completed' },
        { id: 't-6', order: 6, teamId: 'T-1082', title: 'Цифровой двойник лаборатории · весна 2026', status: 'completed' },
        { id: 't-7', order: 7, teamId: 'T-1090', title: 'Мобильный гид по кампусу · весна 2026', status: 'completed' },
        { id: 't-8', order: 8, teamId: 'T-1099', title: 'Сервис обмена учебниками · весна 2026', status: 'in_progress' },
      ],
      experts: [
        { id: 'exp-1', fullName: 'Петрова Анна Сергеевна', initials: 'ПА', department: 'Отделение ИТ', scoredCount: 3, totalCount: 7 },
        { id: 'exp-2', fullName: 'Козлов Дмитрий Викторович', initials: 'КД', department: 'Отделение ИТ', scoredCount: 6, totalCount: 7 },
        { id: 'exp-3', fullName: 'Смирнова Елена Игоревна', initials: 'СЕ', department: 'Отделение электроники', scoredCount: 7, totalCount: 7 },
      ],
    },
    {
      id: 'room-303',
      name: 'ауд. 303',
      scoredCount: 14,
      scoreTotal: 24,
      teams: [
        { id: 't-9', order: 1, teamId: 'T-1101', title: 'Электронная очередь в деканат', status: 'completed' },
        { id: 't-10', order: 2, teamId: 'T-1105', title: 'Система анализа посещаемости лекций', status: 'completed' },
      ],
      experts: [
        { id: 'exp-4', fullName: 'Сидоров Павел Игоревич', initials: 'СП', department: 'Отделение ИТ', scoredCount: 4, totalCount: 8 },
        { id: 'exp-5', fullName: 'Сидорова Мария Олеговна', initials: 'СМ', department: 'Отделение электроники', scoredCount: 5, totalCount: 8 },
        { id: 'exp-6', fullName: 'Иванов Алексей Николаевич', initials: 'ИА', department: 'Отделение ИТ', scoredCount: 5, totalCount: 8 },
      ],
    },
    {
      id: 'room-305',
      name: 'ауд. 305',
      scoredCount: 11,
      scoreTotal: 16,
      teams: [
        { id: 't-11', order: 1, teamId: 'T-1120', title: 'Поиск соседей по общежитию', status: 'completed' },
        { id: 't-12', order: 2, teamId: 'T-1124', title: 'Интерактивная карта корпусов', status: 'pending' },
      ],
      experts: [
        { id: 'exp-1', fullName: 'Петрова Анна Сергеевна', initials: 'ПА', department: 'Отделение ИТ', scoredCount: 5, totalCount: 8 },
        { id: 'exp-2', fullName: 'Козлов Дмитрий Викторович', initials: 'КД', department: 'Отделение ИТ', scoredCount: 6, totalCount: 8 },
      ],
    },
  ],
};

let publishedEventsMap: Record<string, string> = {};

export async function listEvents(): Promise<FacultyEvent[]> {
  return [...events];
}

export async function getEventById(id: string): Promise<FacultyEventDetail | null> {
  const base = events.find((e) => e.id === id);
  if (!base) return null;

  return {
    ...base,
    scoresheetCriteriaCount: base.scoresheetCriteriaCount ?? 4,
    scoresheetMaxScore: base.scoresheetMaxScore ?? 8,
    rooms: eventRoomsMap[id] ? [...eventRoomsMap[id]] : [],
  };
}

export async function createEvent(input: {
  title: string;
  kind: EventKind;
  date: string;
  scoresheetId: string;
  scoresheetTitle: string;
}): Promise<FacultyEvent> {
  const event: FacultyEvent = {
    id: `event-${Date.now()}`,
    title: input.title.trim(),
    kind: input.kind,
    date: input.date,
    status: 'draft',
    roomCount: 0,
    teamCount: 0,
    scoredCount: 0,
    scoreTotal: 0,
    scoresheetId: input.scoresheetId,
    scoresheetTitle: input.scoresheetTitle,
    scoresheetCriteriaCount: 4,
    scoresheetMaxScore: 8,
  };

  events = [event, ...events];
  eventRoomsMap[event.id] = [];
  return event;
}

export async function saveImportedRooms(eventId: string, rooms: EventRoom[]): Promise<FacultyEventDetail> {
  eventRoomsMap[eventId] = rooms;
  const totalTeams = rooms.reduce((acc, r) => acc + r.teams.length, 0);

  events = events.map((e) =>
    e.id === eventId
      ? {
          ...e,
          roomCount: rooms.length,
          teamCount: totalTeams,
        }
      : e
  );

  return (await getEventById(eventId))!;
}

export async function addExpertToRoom(eventId: string, roomId: string, expert: EventExpert): Promise<FacultyEventDetail> {
  const rooms = eventRoomsMap[eventId] || [];
  const room = rooms.find((r) => r.id === roomId);
  if (room && !room.experts.some((exp) => exp.id === expert.id)) {
    room.experts.push(expert);
  }
  return (await getEventById(eventId))!;
}

export async function removeExpertFromRoom(eventId: string, roomId: string, expertId: string): Promise<FacultyEventDetail> {
  const rooms = eventRoomsMap[eventId] || [];
  const room = rooms.find((r) => r.id === roomId);
  if (room) {
    room.experts = room.experts.filter((exp) => exp.id !== expertId);
  }
  return (await getEventById(eventId))!;
}

export async function setEventStatus(eventId: string, status: FacultyEvent['status']): Promise<FacultyEventDetail> {
  events = events.map((e) => (e.id === eventId ? { ...e, status } : e));
  return (await getEventById(eventId))!;
}

export async function updateTeamStatus(
  eventId: string,
  roomId: string,
  teamId: string,
  newStatus: TeamPerformanceStatus
): Promise<FacultyEventDetail> {
  const rooms = eventRoomsMap[eventId] || [];
  const room = rooms.find((r) => r.id === roomId);
  if (room) {
    const team = room.teams.find((t) => t.id === teamId);
    if (team) {
      team.status = newStatus;
    }
  }
  return (await getEventById(eventId))!;
}

export async function moveTeamToRoom(
  eventId: string,
  fromRoomId: string,
  toRoomId: string,
  teamId: string
): Promise<FacultyEventDetail> {
  const rooms = eventRoomsMap[eventId] || [];
  const fromRoom = rooms.find((r) => r.id === fromRoomId);
  const toRoom = rooms.find((r) => r.id === toRoomId);

  if (fromRoom && toRoom) {
    const teamIdx = fromRoom.teams.findIndex((t) => t.id === teamId);
    if (teamIdx !== -1) {
      const [team] = fromRoom.teams.splice(teamIdx, 1);
      team.order = toRoom.teams.length + 1;
      toRoom.teams.push(team);
      fromRoom.teams.forEach((t, i) => {
        t.order = i + 1;
      });
    }
  }
  return (await getEventById(eventId))!;
}

export async function removeTeamFromEvent(
  eventId: string,
  roomId: string,
  teamId: string
): Promise<FacultyEventDetail> {
  const rooms = eventRoomsMap[eventId] || [];
  const room = rooms.find((r) => r.id === roomId);
  if (room) {
    room.teams = room.teams.filter((t) => t.id !== teamId);
    room.teams.forEach((t, i) => {
      t.order = i + 1;
    });
  }
  const totalTeams = rooms.reduce((acc, r) => acc + r.teams.length, 0);
  events = events.map((e) => (e.id === eventId ? { ...e, teamCount: totalTeams } : e));
  return (await getEventById(eventId))!;
}

export async function getEventResults(eventId: string): Promise<EventResultsData | null> {
  const event = await getEventById(eventId);
  if (!event) return null;

  const expertColumns = [
    { id: 'exp-1', name: 'ПЕТРОВА А.' },
    { id: 'exp-2', name: 'КОЗЛОВ Д.' },
    { id: 'exp-3', name: 'СМИРНОВА Е.' },
  ];

  const rawScores: Record<string, Record<string, number | null>> = {
    't-3': { 'exp-1': 7, 'exp-2': 7, 'exp-3': 6 },
    't-1': { 'exp-1': 6, 'exp-2': 7, 'exp-3': 6 },
    't-5': { 'exp-1': 5, 'exp-2': 6, 'exp-3': 6 },
    't-2': { 'exp-1': 5, 'exp-2': 6, 'exp-3': null },
    't-7': { 'exp-1': null, 'exp-2': 5, 'exp-3': 5 },
    't-6': { 'exp-1': null, 'exp-2': 4, 'exp-3': 5 },
    't-8': { 'exp-1': null, 'exp-2': 4, 'exp-3': 3 },
    't-4': { 'exp-1': null, 'exp-2': null, 'exp-3': null },
  };

  const rows: TeamResultRow[] = [];
  event.rooms.forEach((room) => {
    room.teams.forEach((team) => {
      const scores = rawScores[team.id] || { 'exp-1': null, 'exp-2': null, 'exp-3': null };
      const validScores = Object.values(scores).filter((s): s is number => s !== null);
      const avg =
        validScores.length > 0
          ? Number((validScores.reduce((a, b) => a + b, 0) / validScores.length).toFixed(1))
          : null;

      rows.push({
        rank: 0,
        teamId: team.teamId,
        teamTitle: team.title,
        roomName: room.name,
        order: team.order,
        expertScores: scores,
        averageScore: team.status === 'absent' ? null : avg,
        isAbsent: team.status === 'absent',
      });
    });
  });

  rows.sort((a, b) => {
    if (a.isAbsent && !b.isAbsent) return 1;
    if (!a.isAbsent && b.isAbsent) return -1;
    return (b.averageScore || 0) - (a.averageScore || 0);
  });

  rows.forEach((r, idx) => {
    r.rank = idx + 1;
  });

  return {
    eventId: event.id,
    eventTitle: event.title,
    scoresheetTitle: event.scoresheetTitle || 'Предзащита ИТ, базовый',
    maxScore: event.scoresheetMaxScore || 8,
    isClosed: event.status === 'closed',
    isPublished: Boolean(publishedEventsMap[eventId]),
    publishedAt: publishedEventsMap[eventId],
    rooms: event.rooms.map((r) => r.name),
    experts: expertColumns,
    rows,
  };
}

export async function publishEventResults(eventId: string): Promise<EventResultsData> {
  const now = new Date();
  const formatted = `${now.getDate()} октября в ${now.getHours().toString().padStart(2, '0')}:${now
    .getMinutes()
    .toString()
    .padStart(2, '0')}`;
  publishedEventsMap[eventId] = formatted;
  return (await getEventResults(eventId))!;
}