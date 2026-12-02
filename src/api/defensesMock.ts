import { getEventById, listEvents } from './eventsMock';
import type { FacultyEventDetail, EventRoom, FacultyEvent } from '../types/event';
import type { DefenseCriterion, TeamEvaluation } from '../types/defense';

export const mockCriteria: DefenseCriterion[] = [
  {
    id: 'crit-1',
    title: 'Актуальность',
    maxScore: 2,
    levels: [
      { score: 0, label: 'Не раскрыто' },
      { score: 1, label: 'Частично' },
      { score: 2, label: 'Полностью' },
    ],
  },
  {
    id: 'crit-2',
    title: 'Техническая реализация',
    maxScore: 2,
    levels: [
      { score: 0, label: 'Не раскрыто' },
      { score: 1, label: 'Частично' },
      { score: 2, label: 'Полностью' },
    ],
  },
  {
    id: 'crit-3',
    title: 'Демонстрация',
    maxScore: 2,
    levels: [
      { score: 0, label: 'Не раскрыто' },
      { score: 1, label: 'Частично' },
      { score: 2, label: 'Полностью' },
    ],
  },
  {
    id: 'crit-4',
    title: 'Речь и ответы на вопросы',
    maxScore: 2,
    levels: [
      { score: 0, label: 'Не раскрыто' },
      { score: 1, label: 'Частично' },
      { score: 2, label: 'Полностью' },
    ],
  },
];

const STORAGE_KEY = 'tpu_evaluations_store';

function loadEvaluations(): Record<string, TeamEvaluation> {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch {
      return {};
    }
  }

  const initial: Record<string, TeamEvaluation> = {
    't-1': {
      teamId: 't-1',
      scores: { 'crit-1': 2, 'crit-2': 1, 'crit-3': 2, 'crit-4': 1 },
      comment: '',
      status: 'submitted',
      submittedAt: '20 октября в 10:42',
      totalScore: 6,
    },
    't-3': {
      teamId: 't-3',
      scores: { 'crit-1': 2, 'crit-2': 2, 'crit-3': 2, 'crit-4': 1 },
      comment: '',
      status: 'submitted',
      submittedAt: '20 октября в 11:15',
      totalScore: 7,
    },
    't-4': {
      teamId: 't-4',
      scores: {},
      comment: '',
      status: 'absent',
      totalScore: 0,
    },
    't-5': {
      teamId: 't-5',
      scores: { 'crit-1': 1, 'crit-2': 2, 'crit-3': 1, 'crit-4': 1 },
      comment: '',
      status: 'submitted',
      submittedAt: '20 октября в 11:40',
      totalScore: 5,
    },
    't-6': {
      teamId: 't-6',
      scores: { 'crit-1': 2, 'crit-2': 1, 'crit-3': 1 },
      comment: 'Хороший прототип, но не хватает данных о пользователях',
      status: 'draft',
      totalScore: 4,
    },
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  return initial;
}

let evaluationsStore: Record<string, TeamEvaluation> = loadEvaluations();

function persistStore() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(evaluationsStore));
}

export async function getExpertDefenseEvents(): Promise<{
  active: FacultyEventDetail[];
  closed: FacultyEvent[];
}> {
  await new Promise((r) => setTimeout(r, 200));
  const all = await listEvents();
  const activeDetail = await getEventById('event-1');

  return {
    active: activeDetail ? [activeDetail] : [],
    closed: all.filter((e) => e.status === 'closed'),
  };
}

export async function getRoomDetails(eventId: string, roomId = 'room-301'): Promise<{
  event: FacultyEventDetail | null;
  room: EventRoom | null;
}> {
  await new Promise((r) => setTimeout(r, 150));
  const event = await getEventById(eventId);
  if (!event) return { event: null, room: null };

  const room = event.rooms.find((r) => r.id === roomId) || event.rooms[0] || null;
  return { event, room };
}

export async function getTeamEvaluation(teamId: string): Promise<TeamEvaluation> {
  if (evaluationsStore[teamId]) {
    return { ...evaluationsStore[teamId] };
  }
  return {
    teamId,
    scores: {},
    comment: '',
    status: 'not_rated',
    totalScore: 0,
  };
}

export async function saveTeamDraft(
  teamId: string,
  scores: Record<string, number>,
  comment: string
): Promise<TeamEvaluation> {
  const current = evaluationsStore[teamId] || {
    teamId,
    scores: {},
    comment: '',
    status: 'not_rated',
    totalScore: 0,
  };

  const totalScore = Object.values(scores).reduce((acc, s) => acc + s, 0);
  const updated: TeamEvaluation = {
    ...current,
    scores,
    comment,
    status: current.status === 'submitted' ? 'submitted' : 'draft',
    totalScore,
  };

  evaluationsStore[teamId] = updated;
  persistStore();
  return updated;
}

export async function submitTeamEvaluation(
  teamId: string,
  scores: Record<string, number>,
  comment: string
): Promise<TeamEvaluation> {
  const totalScore = Object.values(scores).reduce((acc, s) => acc + s, 0);
  const now = new Date();
  const formattedDate = `${now.getDate()} октября в ${now.getHours().toString().padStart(2, '0')}:${now
    .getMinutes()
    .toString()
    .padStart(2, '0')}`;

  const updated: TeamEvaluation = {
    teamId,
    scores,
    comment,
    status: 'submitted',
    submittedAt: formattedDate,
    totalScore,
  };

  evaluationsStore[teamId] = updated;
  persistStore();
  return updated;
}

export async function setTeamAbsent(teamId: string, isAbsent: boolean): Promise<TeamEvaluation> {
  const current = evaluationsStore[teamId] || {
    teamId,
    scores: {},
    comment: '',
    status: 'not_rated',
    totalScore: 0,
  };

  const updated: TeamEvaluation = {
    ...current,
    status: isAbsent ? 'absent' : Object.keys(current.scores).length > 0 ? 'draft' : 'not_rated',
    totalScore: isAbsent ? 0 : current.totalScore,
  };

  evaluationsStore[teamId] = updated;
  persistStore();
  return updated;
}

export async function getAllEvaluations(): Promise<Record<string, TeamEvaluation>> {
  return { ...evaluationsStore };
}