CREATE TABLE operation_standard (
  id TEXT PRIMARY KEY,
  operation_name TEXT NOT NULL,
  version TEXT NOT NULL,
  workstation TEXT,
  standard_type TEXT,
  prescribed_min_sec REAL,
  prescribed_max_sec REAL,
  prescribed_avg_sec REAL,
  methodological_comment TEXT,
  sop_reference TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE task_standard (
  id TEXT PRIMARY KEY,
  operation_id TEXT NOT NULL,
  task_order INTEGER NOT NULL,
  phase_name TEXT NOT NULL,
  task_name TEXT NOT NULL,
  prescribed_time_sec REAL NOT NULL,
  prescribed_min_sec REAL,
  prescribed_max_sec REAL,
  criticality_weight REAL DEFAULT 1.0,
  methodological_note TEXT,
  FOREIGN KEY (operation_id) REFERENCES operation_standard(id)
);

CREATE TABLE observation_session (
  id TEXT PRIMARY KEY,
  operation_id TEXT NOT NULL,
  operator_id TEXT,
  operator_name TEXT,
  site_id TEXT,
  site_name TEXT,
  workshop_id TEXT,
  station_id TEXT,
  order_reference TEXT,
  material_reference TEXT,
  cycle_date TEXT,
  observer_name TEXT,
  observed_cycle_count INTEGER,
  notes TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (operation_id) REFERENCES operation_standard(id)
);

CREATE TABLE task_observation (
  id TEXT PRIMARY KEY,
  observation_session_id TEXT NOT NULL,
  task_id TEXT NOT NULL,
  task_order INTEGER NOT NULL,
  phase_name TEXT NOT NULL,
  task_name TEXT NOT NULL,
  prescribed_time_sec REAL NOT NULL,
  real_1_sec REAL,
  real_2_sec REAL,
  real_3_sec REAL,
  real_4_sec REAL,
  real_5_sec REAL,
  average_real_sec REAL,
  gap_sec REAL,
  performance_pct REAL,
  gap_level TEXT,
  criticality_score REAL,
  variability_index REAL,
  stability_index REAL,
  drift_index REAL,
  probable_causes_json TEXT,
  ergonomic_tags_json TEXT,
  ergonomic_comment TEXT,
  timestamp_start TEXT,
  timestamp_end TEXT,
  FOREIGN KEY (observation_session_id) REFERENCES observation_session(id),
  FOREIGN KEY (task_id) REFERENCES task_standard(id)
);