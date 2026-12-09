export type RelationshipStatus = 'PENDING' | 'YES' | 'NO';

export type RelationshipState = {
  id: number;
  status: RelationshipStatus;
  met_at_utc: string;
  decided_at_utc: string | null;
  anniversary_start_utc: string | null;
  updated_at_utc: string;
  /** When set, the clock stops counting at this moment. */
  ended_at_utc?: string | null;
};

export type Milestone = {
  id: string;
  title: string;
  date_utc: string;
  kind?: 'past' | 'future';
  notes?: string;
};

export type ClockUnit = 'years' | 'months' | 'days' | 'hours' | 'minutes' | 'seconds' | 'milliseconds';

export type ElapsedParts = {
  years: number;
  months: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  milliseconds: number;
  totalMs: number;
};

export type JourneyTab = 'clock' | 'boxes' | 'milestones';

export type AdminAction = 'accept_primary' | 'accept_secondary' | 'override_reset';

export type AdminStep = 1 | 2 | 3;
