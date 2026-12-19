import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import { seedQuestions } from '../data/seedQuestions.js';
import { codingProblems } from '../data/codingProblems.js';
import { PostgresDbService } from './postgresDbService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEMO_USER_ID = 'usr_alex_sharma_01';

const FALLBACK_SCHEMA_SQL = `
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
`;

function parseJson(value, fallback) {
  if (value === null || value === undefined) return fallback;
  if (typeof value === 'string') {
    try {
      return JSON.parse(value);
    } catch {
      return fallback;
    }
  }
  return value;
}

function toMysqlDatetime(dateVal) {
  if (!dateVal) return null;
  const d = dateVal instanceof Date ? dateVal : new Date(dateVal);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 19).replace('T', ' ');
}

function mapUserRow(row) {
  if (!row) return null;
  return {
    _id: row.id,
    name: row.name,
    email: row.email,
    password: row.password,
    targetRole: row.target_role,
    experienceLevel: row.experience_level,
    skills: parseJson(row.skills, []),
    interviewGoals: parseJson(row.interview_goals, []),
    readinessScore: row.readiness_score,
    readinessBreakdown: parseJson(row.readiness_breakdown, {}),
    xp: row.xp,
    streakDays: row.streak_days,
    lastActiveDate: row.last_active_date,
    badges: parseJson(row.badges, []),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function mapInterviewRow(row) {
  if (!row) return null;
  return {
    _id: row.id,
    userId: row.user_id,
    role: row.role,
    interviewType: row.interview_type,
    difficulty: row.difficulty,
    personality: row.personality,
    mode: row.mode,
    durationMinutes: row.duration_minutes,
    totalQuestions: row.total_questions,
    status: row.status,
    currentDifficultyScore: row.current_difficulty_score,
    questions: parseJson(row.questions, []),
    overallEvaluation: parseJson(row.overall_evaluation, null),
    createdAt: row.created_at,
    completedAt: row.completed_at
  };
}

function mapJobRow(row) {
  if (!row) return null;
  return {
    _id: row.id,
    userId: row.user_id,
    company: row.company,
    role: row.role,
    rawText: row.raw_text,
    requiredSkills: parseJson(row.required_skills, []),
    preferredSkills: parseJson(row.preferred_skills, []),
    matchScore: row.match_score,
    matchedSkills: parseJson(row.matched_skills, []),
    missingSkills: parseJson(row.missing_skills, []),
    gapAnalysis: parseJson(row.gap_analysis, null),
    recommendations: parseJson(row.recommendations, null),
    createdAt: row.created_at
  };
}

function mapPlanRow(row) {
  if (!row) return null;
  return {
    _id: row.id,
    userId: row.user_id,
    title: row.title,
    detectedWeaknesses: parseJson(row.detected_weaknesses, []),
    days: parseJson(row.days, []),
    updatedAt: row.updated_at
  };
}

function mapQuestionRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    role: row.role,
    topic: row.topic,
    subtopic: row.subtopic,
    category: row.category,
    difficulty: row.difficulty,
    difficultyLevel: row.difficulty_level,
    question: row.question,
    expectedConcepts: parseJson(row.expected_concepts, []),
    sampleAnswer: row.sample_answer,
    followUps: parseJson(row.follow_ups, [])
  };
}

function mapCodingProblemRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    difficulty: row.difficulty,
    category: row.category,
    acceptanceRate: row.acceptance_rate,
    functionName: row.function_name,
    description: row.description,
    examples: parseJson(row.examples, []),
    starterCode: parseJson(row.starter_code, {}),
    testCases: parseJson(row.test_cases, []),
    optimalComplexity: parseJson(row.optimal_complexity, {}),
    hints: parseJson(row.hints, [])
  };
}

function mapCodingSubmissionRow(row) {
  if (!row) return null;
  return {
    _id: row.id,
    userId: row.user_id,
    problemId: row.problem_id,
    problemTitle: row.problem_title,
    language: row.language,
    code: row.code,
    status: row.status,
    testResults: parseJson(row.test_results, []),
    evaluation: parseJson(row.evaluation, {}),
    submittedAt: row.submitted_at
  };
}

function mapResumeRow(row) {
  if (!row) return null;
  return {
    _id: row.id,
    userId: row.user_id,
    fileName: row.file_name,
    rawText: row.raw_text,
    parsedData: parseJson(row.parsed_data, {}),
    summary: row.summary,
    generatedQuestions: parseJson(row.generated_questions, []),
    createdAt: row.created_at
  };
}

const USER_COLUMN_MAP = {
  name: { col: 'name', json: false },
  email: { col: 'email', json: false },
  password: { col: 'password', json: false },
  targetRole: { col: 'target_role', json: false },
  experienceLevel: { col: 'experience_level', json: false },
  skills: { col: 'skills', json: true },
  interviewGoals: { col: 'interview_goals', json: true },
  readinessScore: { col: 'readiness_score', json: false },
  readinessBreakdown: { col: 'readiness_breakdown', json: true },
  xp: { col: 'xp', json: false },
  streakDays: { col: 'streak_days', json: false },
  lastActiveDate: { col: 'last_active_date', datetime: true },
  badges: { col: 'badges', json: true }
};

class MySqlDbService {
  constructor() {
    this.pool = null;
    this.initPromise = null;
    this.engineName = 'MySQL';
  }

  getConfig() {
    const connUrl = process.env.DATABASE_URL || process.env.MYSQL_URL || process.env.MYSQL_PUBLIC_URL;
    if (connUrl) {
      const parsed = new URL(connUrl);
      const dbName = parsed.pathname.replace(/^\//, '') || process.env.DB_NAME || 'ai_interview_coach';
      const sslParam = parsed.searchParams.get('ssl-mode') || parsed.searchParams.get('ssl');
      const useSsl =
        process.env.DB_SSL === 'true' ||
        (process.env.DB_SSL !== 'false' && (sslParam === 'REQUIRED' || sslParam === 'true' || !['127.0.0.1', 'localhost'].includes(parsed.hostname)));
      return {
        host: parsed.hostname,
        port: Number(parsed.port || 3306),
        user: decodeURIComponent(parsed.username),
        password: decodeURIComponent(parsed.password),
        database: dbName,
        ssl: useSsl ? { rejectUnauthorized: false } : undefined
      };
    }

    const host = process.env.DB_HOST || '127.0.0.1';
    const dbName = process.env.DB_NAME || 'ai_interview_coach';
    if (!/^[a-zA-Z0-9_]+$/.test(dbName)) {
      throw new Error(`Invalid DB_NAME "${dbName}". Only letters, numbers, and underscores are allowed.`);
    }
    const useSsl =
      process.env.DB_SSL === 'true' ||
      (process.env.DB_SSL !== 'false' && !['127.0.0.1', 'localhost'].includes(host));

    return {
      host,
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: dbName,
      ssl: useSsl ? { rejectUnauthorized: false } : undefined
    };
  }

  async init() {
    if (this.pool) return this.pool;
    if (this.initPromise) return this.initPromise;

    this.initPromise = (async () => {
      const cfg = this.getConfig();

      if (process.env.VERCEL && ['127.0.0.1', 'localhost'].includes(cfg.host)) {
        throw new Error(
          'MySQL cloud credentials are not configured in Vercel Environment Variables (set DATABASE_URL or DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME).'
        );
      }

      // 1. Ensure database exists (skip gracefully if managed MySQL restricts CREATE DATABASE)
      try {
        const bootstrapConn = await mysql.createConnection({
          host: cfg.host,
          port: cfg.port,
          user: cfg.user,
          password: cfg.password,
          ssl: cfg.ssl,
          allowPublicKeyRetrieval: true,
          connectTimeout: 6000
        });
        try {
          await bootstrapConn.query(
            `CREATE DATABASE IF NOT EXISTS \`${cfg.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
          );
        } finally {
          await bootstrapConn.end();
        }
      } catch (err) {
        if (err.code !== 'ER_DBACCESS_DENIED_ERROR' && err.code !== 'ER_ACCESS_DENIED_ERROR') {
          throw err;
        }
      }

      // 2. Create connection pool bound to target database
      this.pool = mysql.createPool({
        host: cfg.host,
        port: cfg.port,
        user: cfg.user,
        password: cfg.password,
        database: cfg.database,
        ssl: cfg.ssl,
        allowPublicKeyRetrieval: true,
        connectTimeout: 6000,
        waitForConnections: true,
        connectionLimit: process.env.VERCEL ? 4 : 10,
        queueLimit: 0,
        multipleStatements: true
      });

      // 3. Apply SQL schema (with embedded fallback for serverless bundling)
      const schemaPath = path.resolve(__dirname, '../database/schema.sql');
      const schemaSql = fs.existsSync(schemaPath)
        ? fs.readFileSync(schemaPath, 'utf8')
        : FALLBACK_SCHEMA_SQL;
      await this.pool.query(schemaSql);

      // Ensure coding_problems.test_cases preserves JSON key order (MEDIUMTEXT instead of MySQL JSON)
      const [colRows] = await this.pool.query(
        `SELECT DATA_TYPE FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'coding_problems' AND COLUMN_NAME = 'test_cases'`,
        [cfg.database]
      );
      if (colRows[0]?.DATA_TYPE === 'json') {
        await this.pool.query('ALTER TABLE coding_problems MODIFY COLUMN test_cases MEDIUMTEXT NOT NULL');
        for (const p of codingProblems) {
          await this.pool.query('UPDATE coding_problems SET test_cases = ? WHERE id = ?', [
            JSON.stringify(p.testCases || []),
            p.id
          ]);
        }
      }

      // 4. Seed initial catalog & demo data idempotently
      await this.seedInitialData();

      return this.pool;
    })();

    try {
      return await this.initPromise;
    } catch (err) {
      this.initPromise = null;
      this.pool = null;
      throw err;
    }
  }

  async getPool() {
    return this.init();
  }

  async seedInitialData() {
    const pool = this.pool;

    // Seed / sync Questions catalog if any new questions were added
    const [[{ qCount }]] = await pool.query('SELECT COUNT(*) AS qCount FROM questions');
    if (qCount < seedQuestions.length && seedQuestions.length > 0) {
      const values = seedQuestions.map((q) => [
        q.id,
        q.role || 'Software Engineer',
        q.topic || 'General',
        q.subtopic || null,
        q.category || 'Technical',
        q.difficulty || 'Medium',
        q.difficultyLevel || 2,
        q.question,
        JSON.stringify(q.expectedConcepts || []),
        q.sampleAnswer || null,
        JSON.stringify(q.followUps || [])
      ]);
      await pool.query(
        `INSERT IGNORE INTO questions
         (id, role, topic, subtopic, category, difficulty, difficulty_level, question, expected_concepts, sample_answer, follow_ups)
         VALUES ?`,
        [values]
      );
    }

    // Seed Coding Problems catalog if empty
    const [[{ cCount }]] = await pool.query('SELECT COUNT(*) AS cCount FROM coding_problems');
    if (cCount === 0 && codingProblems.length > 0) {
      const values = codingProblems.map((p, idx) => [
        p.id,
        p.title,
        p.difficulty,
        p.category,
        p.acceptanceRate || null,
        p.functionName || null,
        p.description,
        JSON.stringify(p.examples || []),
        JSON.stringify(p.starterCode || {}),
        JSON.stringify(p.testCases || []),
        JSON.stringify(p.optimalComplexity || {}),
        JSON.stringify(p.hints || []),
        idx + 1
      ]);
      await pool.query(
        `INSERT IGNORE INTO coding_problems
         (id, title, difficulty, category, acceptance_rate, function_name, description, examples, starter_code, test_cases, optimal_complexity, hints, sort_order)
         VALUES ?`,
        [values]
      );
    }

    // Seed Demo Candidate (Alex Sharma) if missing
    const [demoRows] = await pool.query('SELECT id FROM users WHERE id = ?', [DEMO_USER_ID]);
    if (demoRows.length === 0) {
      const defaultPasswordHash = bcrypt.hashSync('demo12345', 10);
      const demoBadges = [
        { id: 'badge_first_interview', name: 'First Step', icon: 'Target', unlockedAt: new Date(Date.now() - 6 * 86400000) },
        { id: 'badge_7_streak', name: '7-Day Streak Master', icon: 'Flame', unlockedAt: new Date() },
        { id: 'badge_tech_expert', name: 'Algorithm Ace', icon: 'Code', unlockedAt: new Date(Date.now() - 2 * 86400000) },
        { id: 'badge_star_pro', name: 'STAR Storyteller', icon: 'Award', unlockedAt: new Date(Date.now() - 4 * 86400000) }
      ];

      await pool.query(
        `INSERT IGNORE INTO users
         (id, name, email, password, target_role, experience_level, skills, interview_goals, readiness_score, readiness_breakdown, xp, streak_days, last_active_date, badges, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          DEMO_USER_ID,
          'Alex Sharma',
          'alex.sharma@example.com',
          defaultPasswordHash,
          'Full Stack Developer',
          '1-3 years',
          JSON.stringify(['React', 'Node.js', 'Java', 'SQL', 'TypeScript', 'System Design', 'MongoDB']),
          JSON.stringify(['Master System Design', 'Improve STAR behavioral stories', 'Ace SQL optimization']),
          78,
          JSON.stringify({ technical: 84, communication: 72, problemSolving: 81, confidence: 68, clarity: 79 }),
          920,
          7,
          toMysqlDatetime(new Date()),
          JSON.stringify(demoBadges),
          toMysqlDatetime(new Date(Date.now() - 14 * 86400000))
        ]
      );

      const pastQuestions = [
        {
          questionId: 'tech-java-01',
          questionText: 'Can you explain the difference between ArrayList and LinkedList and tell me when you would choose one over the other?',
          topic: 'Java',
          difficultyLevel: 2,
          isFollowUp: false,
          candidateAnswer: 'ArrayList uses a contiguous dynamic array under the hood so index lookups are O(1). LinkedList is a doubly linked list of pointers so lookup is O(N). ArrayList is almost always better due to CPU caching and contiguous memory.',
          speechMetrics: { wpm: 138, fillerWordCount: 1, fillerWords: ['basically'], durationSeconds: 45, pauseCount: 1, clarityScore: 92 },
          evaluation: {
            score: 9,
            technicalKnowledge: 9,
            clarity: 9,
            relevance: 10,
            depth: 8,
            strengths: ['Highlighted CPU cache locality', 'Accurate time complexities'],
            improvements: ['Mention memory overhead of LinkedList node objects'],
            betterAnswer: 'ArrayList is backed by an array with O(1) random access and superior CPU cache locality. LinkedList stores nodes with two pointers each, adding 24-32 bytes overhead per element. ArrayList is preferred in 99% of workloads unless frequent O(1) insertions at the head are required.',
            interviewerPerspective: 'Demonstrates strong foundational memory and data structure knowledge.',
            mistakeExplanation: {
              missing: ['Pointer overhead comparison'],
              incorrect: [],
              whyItMatters: 'Illustrates low-level hardware memory awareness',
              howToImprove: 'Discuss 64-bit JVM object header and reference sizes.'
            }
          },
          answeredAt: new Date(Date.now() - 3 * 86400000)
        },
        {
          questionId: 'tech-backend-01',
          questionText: "Explain how B-Tree indexes work in relational databases. Why might a query with `WHERE age > 25 AND city = 'NY'` fail to use a composite index on `(age, city)` efficiently?",
          topic: 'DBMS & SQL',
          difficultyLevel: 3,
          isFollowUp: true,
          candidateAnswer: "A composite index on (age, city) sorts primarily by age. Because age > 25 is a range condition, the database finds the first age > 25, but after that it cannot jump to city='NY' because records are ordered by age first. The index should be (city, age).",
          evaluation: {
            score: 9,
            technicalKnowledge: 10,
            clarity: 9,
            relevance: 9,
            depth: 9,
            strengths: ['Correctly stated leftmost prefix and range condition limitation', 'Proposed optimal index column order'],
            improvements: ['Mention index-only scans'],
            betterAnswer: 'In composite indexes, range predicates prevent the engine from using subsequent index columns for seeks. An index on (city, age) allows an exact seek on city followed by a range scan on age.',
            interviewerPerspective: 'Senior-level database performance insight.',
            mistakeExplanation: { missing: [], incorrect: [], whyItMatters: 'Directly prevents slow table scans in high-load queries.', howToImprove: 'Add EXPLAIN ANALYZE examples.' }
          },
          answeredAt: new Date(Date.now() - 3 * 86400000)
        }
      ];

      const overallEval = {
        overallScore: 86,
        technicalScore: 92,
        communicationScore: 80,
        problemSolvingScore: 88,
        clarityScore: 87,
        answerStructureScore: 84,
        topStrengths: ['Java Collections', 'Database Index Optimization', 'Algorithmic Complexity'],
        topWeaknesses: ['Filler word reduction in spoken transitions', 'STAR story structure depth'],
        interviewMirror: {
          technicalImpression: 'Very strong senior technical depth and architectural reasoning.',
          communicationImpression: 'Clear, concise, and structured. Minimal hesitation.',
          problemSolvingImpression: 'Breaks down edge cases systematically before proposing solutions.',
          overallImpression: 'Strong Hire recommendation for Full Stack Engineer role.'
        },
        recommendedActionPlan: [
          'Practice 5 SQL optimization and window function problems',
          'Refine STAR answers for behavioral conflict resolution',
          'Practice live voice pace control (aim for 130-145 WPM)'
        ]
      };

      const threeDaysAgo = toMysqlDatetime(new Date(Date.now() - 3 * 86400000));
      await pool.query(
        `INSERT IGNORE INTO interviews
         (id, user_id, role, interview_type, difficulty, personality, mode, duration_minutes, total_questions, status, current_difficulty_score, questions, overall_evaluation, created_at, completed_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          'int_alex_hist_01',
          DEMO_USER_ID,
          'Full Stack Developer',
          'Technical',
          'Adaptive',
          'Professional',
          'Text',
          20,
          4,
          'completed',
          2,
          JSON.stringify(pastQuestions),
          JSON.stringify(overallEval),
          threeDaysAgo,
          threeDaysAgo
        ]
      );

      const demoDays = [
        {
          dayNumber: 1,
          topic: 'SQL Joins & Index Optimization',
          description: 'Master B-Tree index ordering, EXPLAIN query plans, and complex multi-table aggregations.',
          completed: true,
          tasks: [
            { id: 't1_1', title: 'Complete 5 SQL query optimization drills in Practice mode', type: 'practice', completed: true },
            { id: 't1_2', title: 'Review composite index leftmost prefix rule', type: 'study', completed: true }
          ]
        },
        {
          dayNumber: 2,
          topic: 'React Performance & Concurrent Mode',
          description: 'Deep dive into Virtual DOM reconciliation, useTransition, and useMemo edge cases.',
          completed: true,
          tasks: [
            { id: 't2_1', title: 'Practice React hooks rendering lifecycle questions', type: 'questions', completed: true },
            { id: 't2_2', title: 'Solve Sliding Window coding challenge', type: 'coding', completed: true }
          ]
        },
        {
          dayNumber: 3,
          topic: 'Behavioral & Conflict Resolution (STAR)',
          description: 'Structure high-impact stories with clear Situation, Task, personal Action, and quantified Result.',
          completed: true,
          tasks: [
            { id: 't3_1', title: 'Complete a 15-min Behavioral Mock Interview', type: 'interview', completed: true },
            { id: 't3_2', title: 'Refine personal story on technical disagreement', type: 'study', completed: true }
          ]
        },
        {
          dayNumber: 4,
          topic: 'Distributed Systems & Caching Strategies',
          description: 'Review cache-aside, write-through, Redis cluster partitioning, and consistency models.',
          completed: false,
          tasks: [
            { id: 't4_1', title: 'Design a high-throughput URL shortener with rate limiting', type: 'system_design', completed: false },
            { id: 't4_2', title: 'Practice 3 System Design questions in Question Bank', type: 'questions', completed: false }
          ]
        },
        {
          dayNumber: 5,
          topic: 'Data Structures & Tree Traversals',
          description: 'Solve Medium/Hard Binary Tree, Heap, and Graph search problems.',
          completed: false,
          tasks: [
            { id: 't5_1', title: 'Solve 2 Graph/Tree coding challenges in Coding Studio', type: 'coding', completed: false },
            { id: 't5_2', title: 'Practice voice delivery for time complexity explanations', type: 'practice', completed: false }
          ]
        },
        {
          dayNumber: 6,
          topic: 'Stress & Strict Interview Simulation',
          description: 'Practice answering under challenging follow-up probes with strict interviewer personality.',
          completed: false,
          tasks: [
            { id: 't6_1', title: 'Complete a 20-min Stress Mode Mock Interview', type: 'interview', completed: false }
          ]
        },
        {
          dayNumber: 7,
          topic: 'Final Full-Length Mock Interview & Review',
          description: 'Complete full 30-minute mixed technical & behavioral interview to calibrate final readiness score.',
          completed: false,
          tasks: [
            { id: 't7_1', title: 'Full 30-min Mock Interview', type: 'interview', completed: false },
            { id: 't7_2', title: 'Inspect Interview Mirror and final readiness score', type: 'review', completed: false }
          ]
        }
      ];

      await pool.query(
        `INSERT IGNORE INTO preparation_plans
         (id, user_id, title, detected_weaknesses, days, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          'plan_alex_01',
          DEMO_USER_ID,
          '7-Day Personalized Full-Stack Preparation Plan',
          JSON.stringify(['Complex SQL Joins & Window Functions', 'Behavioral STAR Action Detailing', 'Distributed System Consensus (Raft/Paxos)']),
          JSON.stringify(demoDays),
          toMysqlDatetime(new Date())
        ]
      );

      await pool.query(
        'INSERT IGNORE INTO question_bookmarks (user_id, question_id) VALUES (?, ?)',
        [DEMO_USER_ID, 'tech-backend-01']
      );
    }
  }

  // --- USER METHODS ---
  async findUserByEmail(email) {
    if (!email) return null;
    const pool = await this.getPool();
    const normalized = email.trim().toLowerCase();
    const [rows] = await pool.query('SELECT * FROM users WHERE LOWER(email) = ? LIMIT 1', [normalized]);
    return mapUserRow(rows[0]);
  }

  async findUserById(id) {
    if (!id) return null;
    const pool = await this.getPool();
    const [rows] = await pool.query('SELECT * FROM users WHERE id = ? LIMIT 1', [id]);
    return mapUserRow(rows[0]);
  }

  async createUser(userData) {
    const pool = await this.getPool();
    const id = `usr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const now = toMysqlDatetime(new Date());
    const skills = userData.skills || ['JavaScript', 'React', 'Node.js'];
    const goals = userData.interviewGoals || ['Prepare for upcoming interviews'];
    const breakdown = { technical: 68, communication: 64, problemSolving: 66, confidence: 60, clarity: 67 };
    const badges = [{ id: 'badge_welcome', name: 'Welcome Aboard', icon: 'Sparkles', unlockedAt: new Date() }];

    await pool.query(
      `INSERT INTO users
       (id, name, email, password, target_role, experience_level, skills, interview_goals, readiness_score, readiness_breakdown, xp, streak_days, last_active_date, badges, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        userData.name.trim(),
        userData.email.trim().toLowerCase(),
        userData.password,
        userData.targetRole || 'Software Engineer',
        userData.experienceLevel || '1-3 years',
        JSON.stringify(skills),
        JSON.stringify(goals),
        65,
        JSON.stringify(breakdown),
        100,
        1,
        now,
        JSON.stringify(badges),
        now
      ]
    );
    return this.findUserById(id);
  }

  async updateUser(id, updateData) {
    const pool = await this.getPool();
    const setClauses = [];
    const params = [];

    for (const [key, val] of Object.entries(updateData || {})) {
      const mapping = USER_COLUMN_MAP[key];
      if (!mapping) continue;
      setClauses.push(`${mapping.col} = ?`);
      if (mapping.json) {
        params.push(JSON.stringify(val));
      } else if (mapping.datetime) {
        params.push(toMysqlDatetime(val));
      } else {
        params.push(val);
      }
    }

    if (setClauses.length === 0) {
      return this.findUserById(id);
    }

    setClauses.push('updated_at = ?');
    params.push(toMysqlDatetime(new Date()));
    params.push(id);

    await pool.query(`UPDATE users SET ${setClauses.join(', ')} WHERE id = ?`, params);
    return this.findUserById(id);
  }

  // --- INTERVIEW METHODS ---
  async createInterview(interviewData) {
    const pool = await this.getPool();
    const id = `int_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const status = interviewData.status || 'in_progress';
    const currentDifficultyScore =
      interviewData.currentDifficultyScore ??
      (interviewData.difficulty === 'Easy' ? 1 : interviewData.difficulty === 'Hard' ? 3 : 2);
    const createdAt = toMysqlDatetime(interviewData.createdAt || new Date());

    await pool.query(
      `INSERT INTO interviews
       (id, user_id, role, interview_type, difficulty, personality, mode, duration_minutes, total_questions, status, current_difficulty_score, questions, overall_evaluation, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        interviewData.userId,
        interviewData.role || 'Software Engineer',
        interviewData.interviewType || 'Technical',
        interviewData.difficulty || 'Adaptive',
        interviewData.personality || 'Professional',
        interviewData.mode || 'Text',
        Number(interviewData.durationMinutes) || 20,
        Number(interviewData.totalQuestions) || 5,
        status,
        currentDifficultyScore,
        JSON.stringify(interviewData.questions || []),
        interviewData.overallEvaluation ? JSON.stringify(interviewData.overallEvaluation) : null,
        createdAt
      ]
    );
    return this.getInterviewById(id);
  }

  async getInterviewById(id) {
    const pool = await this.getPool();
    const [rows] = await pool.query('SELECT * FROM interviews WHERE id = ? LIMIT 1', [id]);
    return mapInterviewRow(rows[0]);
  }

  async listUserInterviews(userId) {
    const pool = await this.getPool();
    const [rows] = await pool.query(
      'SELECT * FROM interviews WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );
    return rows.map(mapInterviewRow);
  }

  async updateInterview(id, updates) {
    const pool = await this.getPool();
    const setClauses = [];
    const params = [];

    if (updates.status !== undefined) {
      setClauses.push('status = ?');
      params.push(updates.status);
    }
    if (updates.currentDifficultyScore !== undefined) {
      setClauses.push('current_difficulty_score = ?');
      params.push(updates.currentDifficultyScore);
    }
    if (updates.questions !== undefined) {
      setClauses.push('questions = ?');
      params.push(JSON.stringify(updates.questions));
    }
    if (updates.overallEvaluation !== undefined) {
      setClauses.push('overall_evaluation = ?');
      params.push(JSON.stringify(updates.overallEvaluation));
    }
    if (updates.completedAt !== undefined) {
      setClauses.push('completed_at = ?');
      params.push(toMysqlDatetime(updates.completedAt));
    }

    if (setClauses.length > 0) {
      params.push(id);
      await pool.query(`UPDATE interviews SET ${setClauses.join(', ')} WHERE id = ?`, params);
    }
    return this.getInterviewById(id);
  }

  // --- JOB DESCRIPTION METHODS ---
  async saveJobDescription(jobData) {
    const pool = await this.getPool();
    const id = `jd_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const now = toMysqlDatetime(new Date());

    await pool.query(
      `INSERT INTO job_descriptions
       (id, user_id, company, role, raw_text, required_skills, preferred_skills, match_score, matched_skills, missing_skills, gap_analysis, recommendations, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        jobData.userId,
        jobData.company || 'Target Company',
        jobData.role || 'Software Engineer',
        jobData.rawText,
        JSON.stringify(jobData.requiredSkills || []),
        JSON.stringify(jobData.preferredSkills || []),
        Number(jobData.matchScore) || 0,
        JSON.stringify(jobData.matchedSkills || []),
        JSON.stringify(jobData.missingSkills || []),
        jobData.gapAnalysis ? JSON.stringify(jobData.gapAnalysis) : null,
        jobData.recommendations ? JSON.stringify(jobData.recommendations) : null,
        now
      ]
    );

    const [rows] = await pool.query('SELECT * FROM job_descriptions WHERE id = ? LIMIT 1', [id]);
    return mapJobRow(rows[0]);
  }

  async getJobDescriptionByUserId(userId) {
    const pool = await this.getPool();
    const [rows] = await pool.query(
      'SELECT * FROM job_descriptions WHERE user_id = ? ORDER BY created_at DESC LIMIT 1',
      [userId]
    );
    return mapJobRow(rows[0]);
  }

  // --- PREPARATION PLAN METHODS ---
  async getPreparationPlan(userId) {
    const pool = await this.getPool();
    const [rows] = await pool.query(
      'SELECT * FROM preparation_plans WHERE user_id = ? LIMIT 1',
      [userId]
    );
    return mapPlanRow(rows[0]);
  }

  async savePreparationPlan(userId, planData) {
    const pool = await this.getPool();
    const id = `plan_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const now = toMysqlDatetime(new Date());

    await pool.query(
      `INSERT INTO preparation_plans (id, user_id, title, detected_weaknesses, days, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         title = VALUES(title),
         detected_weaknesses = VALUES(detected_weaknesses),
         days = VALUES(days),
         updated_at = VALUES(updated_at)`,
      [
        id,
        userId,
        planData.title || '7-Day Preparation Plan',
        JSON.stringify(planData.detectedWeaknesses || []),
        JSON.stringify(planData.days || []),
        now
      ]
    );

    return this.getPreparationPlan(userId);
  }

  async updateTaskStatus(userId, dayNumber, taskId, completed) {
    const plan = await this.getPreparationPlan(userId);
    if (!plan) return null;

    const day = plan.days.find((d) => d.dayNumber === Number(dayNumber));
    if (day) {
      const task = day.tasks.find((t) => t.id === taskId);
      if (task) task.completed = completed;
      day.completed = day.tasks.every((t) => t.completed);
    }

    const pool = await this.getPool();
    await pool.query(
      'UPDATE preparation_plans SET days = ?, updated_at = ? WHERE user_id = ?',
      [JSON.stringify(plan.days), toMysqlDatetime(new Date()), userId]
    );

    return this.getPreparationPlan(userId);
  }

  // --- QUESTIONS & BOOKMARKS ---
  async getAllQuestions() {
    const pool = await this.getPool();
    const [rows] = await pool.query('SELECT * FROM questions');
    return rows.map(mapQuestionRow);
  }

  async getBookmarkedQuestionIds(userId) {
    if (!userId) return [];
    const pool = await this.getPool();
    const [rows] = await pool.query(
      'SELECT question_id FROM question_bookmarks WHERE user_id = ?',
      [userId]
    );
    return rows.map((r) => r.question_id);
  }

  async toggleBookmark(userId, questionId) {
    const pool = await this.getPool();
    const [existing] = await pool.query(
      'SELECT 1 FROM question_bookmarks WHERE user_id = ? AND question_id = ? LIMIT 1',
      [userId, questionId]
    );

    if (existing.length > 0) {
      await pool.query(
        'DELETE FROM question_bookmarks WHERE user_id = ? AND question_id = ?',
        [userId, questionId]
      );
      return { bookmarked: false };
    }

    await pool.query(
      'INSERT INTO question_bookmarks (user_id, question_id) VALUES (?, ?)',
      [userId, questionId]
    );
    return { bookmarked: true };
  }

  // --- CODING PROBLEMS & SUBMISSIONS ---
  async getCodingProblems() {
    const pool = await this.getPool();
    const [rows] = await pool.query('SELECT * FROM coding_problems ORDER BY sort_order ASC, id ASC');
    return rows.map(mapCodingProblemRow);
  }

  async getCodingProblemById(id) {
    const pool = await this.getPool();
    const [rows] = await pool.query('SELECT * FROM coding_problems WHERE id = ? LIMIT 1', [id]);
    return mapCodingProblemRow(rows[0]);
  }

  async saveCodingSubmission(submission) {
    const pool = await this.getPool();
    const id = `sub_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const now = toMysqlDatetime(new Date());

    await pool.query(
      `INSERT INTO coding_submissions
       (id, user_id, problem_id, problem_title, language, code, status, test_results, evaluation, submitted_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        submission.userId,
        submission.problemId,
        submission.problemTitle,
        submission.language,
        submission.code,
        submission.status,
        JSON.stringify(submission.testResults || []),
        JSON.stringify(submission.evaluation || {}),
        now
      ]
    );

    const [rows] = await pool.query('SELECT * FROM coding_submissions WHERE id = ? LIMIT 1', [id]);
    return mapCodingSubmissionRow(rows[0]);
  }

  // --- RESUME METHODS ---
  async saveResume(resumeData) {
    const pool = await this.getPool();
    const id = `res_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const now = toMysqlDatetime(new Date());

    await pool.query(
      `INSERT INTO resumes
       (id, user_id, file_name, raw_text, parsed_data, summary, generated_questions, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        resumeData.userId,
        resumeData.fileName,
        resumeData.rawText,
        JSON.stringify(resumeData.parsedData || {}),
        resumeData.summary || null,
        JSON.stringify(resumeData.generatedQuestions || []),
        now
      ]
    );

    const [rows] = await pool.query('SELECT * FROM resumes WHERE id = ? LIMIT 1', [id]);
    return mapResumeRow(rows[0]);
  }

  async getResumeByUserId(userId) {
    const pool = await this.getPool();
    const [rows] = await pool.query(
      'SELECT * FROM resumes WHERE user_id = ? ORDER BY created_at DESC LIMIT 1',
      [userId]
    );
    return mapResumeRow(rows[0]);
  }
}

const mysqlDb = new MySqlDbService();
const postgresDb = new PostgresDbService();

function getActiveDb() {
  const pgConn =
    process.env.POSTGRES_URL ||
    process.env.DATABASE_URL_UNPOOLED ||
    process.env.DATABASE_URL ||
    '';
  if (pgConn && /^postgres(ql)?:\/\//i.test(pgConn.trim())) {
    return postgresDb;
  }
  return mysqlDb;
}

export const db = new Proxy(
  {},
  {
    get(_target, prop) {
      const targetDb = getActiveDb();
      const val = targetDb[prop];
      return typeof val === 'function' ? val.bind(targetDb) : val;
    }
  }
);
