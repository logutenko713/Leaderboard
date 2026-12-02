export type EvaluationStatus = 'not_rated' | 'draft' | 'submitted' | 'absent';

export interface CriterionLevel {
  score: number;
  label: string;
}

export interface DefenseCriterion {
  id: string;
  title: string;
  maxScore: number;
  levels: CriterionLevel[];
}

export interface TeamEvaluation {
  teamId: string;
  scores: Record<string, number>;
  comment: string;
  status: EvaluationStatus;
  submittedAt?: string;
  totalScore: number;
}