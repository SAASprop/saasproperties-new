-- Full schema for a FRESH database only.
-- Because of IF NOT EXISTS, editing this file does NOT change an existing
-- table — live column changes need a migration in ./migrations.
CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,

  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  nationality TEXT,
  message TEXT,
  project_name TEXT,

  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  utm_content TEXT,

  client_ip TEXT,
  user_agent TEXT,
  referrer TEXT,

  device_type TEXT,
  browser TEXT,
  browser_version TEXT,
  os TEXT,

  country TEXT,
  city TEXT,
  region TEXT,
  timezone TEXT,
  asn INTEGER,

  -- What Salesforce did with the lead; see migrations/0002_add_salesforce_status.sql.
  -- 'ok' | 'rejected' | 'error', or NULL for rows written before it was tracked.
  salesforce_status TEXT,
  salesforce_error TEXT,
  salesforce_record_id TEXT
);

CREATE INDEX IF NOT EXISTS idx_created_at ON leads(created_at);
CREATE INDEX IF NOT EXISTS idx_email ON leads(email);
CREATE INDEX IF NOT EXISTS idx_phone ON leads(phone);
CREATE INDEX IF NOT EXISTS idx_salesforce_status ON leads(salesforce_status);
