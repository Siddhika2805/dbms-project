-- AI Interview Coach MySQL 8.0 Schema
-- Database: ai_interview_coach (configurable via DB_NAME in server/.env)

CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(191) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  target_role VARCHAR(120) NOT NULL DEFAULT 'Software Engineer',
  experience_level VARCHAR(64) NOT NULL DEFAULT '1-3 years',
  skills JSON NOT NULL,
  interview_goals JSON NOT NULL,
  readiness_score INT NOT NULL DEFAULT 65,
  readiness_breakdown JSON NOT NULL,
  xp INT NOT NULL DEFAULT 100,
  streak_days INT NOT NULL DEFAULT 1,
  last_active_date DATETIME NULL,
  badges JSON NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NULL ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS interviews (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL,
  role VARCHAR(120) NOT NULL,
  interview_type VARCHAR(64) NOT NULL,
  difficulty VARCHAR(64) NOT NULL,
  personality VARCHAR(64) NOT NULL,
  mode VARCHAR(32) NOT NULL DEFAULT 'Text',
  duration_minutes INT NOT NULL DEFAULT 20,
  total_questions INT NOT NULL DEFAULT 5,
  status VARCHAR(32) NOT NULL DEFAULT 'in_progress',
  current_difficulty_score INT NOT NULL DEFAULT 2,
  questions JSON NOT NULL,
  overall_evaluation JSON NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  completed_at DATETIME NULL,
  INDEX idx_interviews_user_created (user_id, created_at),
  CONSTRAINT fk_interviews_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS job_descriptions (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL,
  company VARCHAR(150) NOT NULL DEFAULT 'Target Company',
  role VARCHAR(150) NOT NULL DEFAULT 'Software Engineer',
  raw_text MEDIUMTEXT NOT NULL,
  required_skills JSON NOT NULL,
  preferred_skills JSON NOT NULL,
  match_score INT NOT NULL DEFAULT 0,
  matched_skills JSON NOT NULL,
  missing_skills JSON NOT NULL,
  gap_analysis JSON NULL,
  recommendations JSON NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_job_user_created (user_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS preparation_plans (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL UNIQUE,
  title VARCHAR(255) NOT NULL,
  detected_weaknesses JSON NOT NULL,
  days JSON NOT NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_plans_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS questions (
  id VARCHAR(64) PRIMARY KEY,
  role VARCHAR(120) NOT NULL,
  topic VARCHAR(120) NOT NULL,
  subtopic VARCHAR(120) NULL,
  category VARCHAR(64) NOT NULL,
  difficulty VARCHAR(32) NOT NULL,
  difficulty_level INT NOT NULL DEFAULT 2,
  question TEXT NOT NULL,
  expected_concepts JSON NOT NULL,
  sample_answer MEDIUMTEXT NULL,
  follow_ups JSON NOT NULL,
  INDEX idx_questions_category_diff (category, difficulty)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS question_bookmarks (
  user_id VARCHAR(64) NOT NULL,
  question_id VARCHAR(64) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, question_id),
  CONSTRAINT fk_bookmarks_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_bookmarks_question FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS coding_problems (
  id VARCHAR(64) PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  difficulty VARCHAR(32) NOT NULL,
  category VARCHAR(120) NOT NULL,
  acceptance_rate VARCHAR(32) NULL,
  function_name VARCHAR(120) NULL,
  description MEDIUMTEXT NOT NULL,
  examples JSON NOT NULL,
  starter_code JSON NOT NULL,
  test_cases MEDIUMTEXT NOT NULL,
  optimal_complexity JSON NOT NULL,
  hints JSON NULL,
  sort_order INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS coding_submissions (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL,
  problem_id VARCHAR(64) NOT NULL,
  problem_title VARCHAR(200) NOT NULL,
  language VARCHAR(32) NOT NULL,
  code MEDIUMTEXT NOT NULL,
  status VARCHAR(32) NOT NULL,
  test_results JSON NOT NULL,
  evaluation JSON NOT NULL,
  submitted_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_submissions_user (user_id, submitted_at),
  CONSTRAINT fk_submissions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS resumes (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  raw_text MEDIUMTEXT NOT NULL,
  parsed_data JSON NOT NULL,
  summary MEDIUMTEXT NULL,
  generated_questions JSON NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_resumes_user_created (user_id, created_at),
  CONSTRAINT fk_resumes_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
