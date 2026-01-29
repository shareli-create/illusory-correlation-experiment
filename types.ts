
export type BehaviorType = 'positive' | 'negative';
export type GroupType = 'Group A' | 'Group B';
export type Gender = 'male' | 'female';

export interface GenderedBehavior {
  male: string;
  female: string;
}

export interface BehaviorStatement {
  id: string;
  group: GroupType;
  name: string;
  behavior: string;
  type: BehaviorType;
  gender: Gender;
}

export interface ExperimentResults {
  perceivedA: number;
  perceivedB: number;
  ratingA: number;
  ratingB: number;
}

export interface BehaviorPool {
  positive: GenderedBehavior[];
  negative: GenderedBehavior[];
}

export enum ExperimentStep {
  INTRO,
  LEARNING,
  RATINGS,
  ESTIMATION,
  RESULTS
}
