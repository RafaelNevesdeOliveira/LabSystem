export const SAMPLE_STATUSES = [
  'PLANNED',
  'COLLECTING',
  'COLLECTED',
  'IN_TRANSIT',
  'IN_TRIAGE',
  'ACCEPTED',
  'QUARANTINED',
  'REJECTED',
  'RECEIVED_BY_LAB',
  'IN_ANALYSIS',
  'WAITING_REVIEW',
  'RELEASED',
  'ARCHIVED',
  'CANCELLED',
] as const;

export type SampleStatus = (typeof SAMPLE_STATUSES)[number];
