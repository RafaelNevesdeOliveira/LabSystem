import type { ColumnType, Generated } from 'kysely';
import type { JsonValue } from '../../shared/kernel/json';

type Timestamp = ColumnType<Date, Date | string, Date | string>;
type JsonRecord = Readonly<Record<string, string | number | boolean | null>>;
type JsonColumn<T> = ColumnType<T, string, string>;

export interface SamplesTable {
  id: string;
  tenant_id: string;
  service_order_id: string;
  seal_number: string;
  product_code: string;
  status: string;
  device_metadata: JsonColumn<Readonly<Record<string, string | number>>>;
  created_by: string;
  created_at: Timestamp;
  updated_at: Timestamp;
}

export interface SampleTriageTable {
  id: Generated<number>;
  tenant_id: string;
  sample_id: string;
  outcome: string;
  seal_matches: boolean;
  container_intact: boolean;
  sufficient_volume: boolean;
  reason: string | null;
  performed_by: string;
  performed_at: Timestamp;
}

export interface AuditEventsTable {
  id: string;
  tenant_id: string;
  sample_id: string;
  event_type: string;
  from_status: string | null;
  to_status: string;
  actor_id: string;
  reason: string | null;
  metadata: JsonColumn<JsonRecord>;
  occurred_at: Timestamp;
}

export interface OutboxEventsTable {
  id: string;
  tenant_id: string;
  event_type: string;
  aggregate_type: string;
  aggregate_id: string;
  dedupe_key: string;
  payload: JsonColumn<JsonValue>;
  status: Generated<string>;
  attempts: Generated<number>;
  available_at: Timestamp;
  processed_at: Timestamp | null;
  last_error: string | null;
  created_at: Timestamp;
}

export interface DatabaseSchema {
  samples: SamplesTable;
  sample_triage: SampleTriageTable;
  audit_events: AuditEventsTable;
  outbox_events: OutboxEventsTable;
}
