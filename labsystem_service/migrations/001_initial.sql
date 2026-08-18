CREATE TABLE IF NOT EXISTS schema_migrations (
  name text PRIMARY KEY,
  applied_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS samples (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  service_order_id varchar(80) NOT NULL,
  seal_number varchar(80) NOT NULL,
  product_code varchar(80) NOT NULL,
  status varchar(40) NOT NULL,
  device_metadata jsonb NOT NULL,
  created_by varchar(120) NOT NULL,
  created_at timestamptz NOT NULL,
  updated_at timestamptz NOT NULL,
  CONSTRAINT uq_samples_tenant_seal UNIQUE (tenant_id, seal_number)
);

CREATE INDEX IF NOT EXISTS idx_samples_tenant_status ON samples (tenant_id, status);

CREATE TABLE IF NOT EXISTS sample_triage (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tenant_id uuid NOT NULL,
  sample_id uuid NOT NULL REFERENCES samples(id),
  outcome varchar(40) NOT NULL,
  seal_matches boolean NOT NULL,
  container_intact boolean NOT NULL,
  sufficient_volume boolean NOT NULL,
  reason text,
  performed_by varchar(120) NOT NULL,
  performed_at timestamptz NOT NULL
);

CREATE TABLE IF NOT EXISTS audit_events (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  sample_id uuid NOT NULL REFERENCES samples(id),
  event_type varchar(120) NOT NULL,
  from_status varchar(40),
  to_status varchar(40) NOT NULL,
  actor_id varchar(120) NOT NULL,
  reason text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  occurred_at timestamptz NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_audit_tenant_sample_time
  ON audit_events (tenant_id, sample_id, occurred_at);

CREATE TABLE IF NOT EXISTS outbox_events (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  event_type varchar(120) NOT NULL,
  aggregate_type varchar(80) NOT NULL,
  aggregate_id uuid NOT NULL,
  dedupe_key varchar(200) NOT NULL UNIQUE,
  payload jsonb NOT NULL,
  status varchar(30) NOT NULL DEFAULT 'PENDING',
  attempts integer NOT NULL DEFAULT 0,
  available_at timestamptz NOT NULL,
  processed_at timestamptz,
  last_error text,
  created_at timestamptz NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_outbox_pending
  ON outbox_events (status, available_at)
  WHERE status IN ('PENDING', 'FAILED');
