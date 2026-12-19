import pg from 'pg';
import bcrypt from 'bcryptjs';
import { seedQuestions } from '../data/seedQuestions.js';
import { codingProblems } from '../data/codingProblems.js';

const { Pool } = pg;
const DEMO_USER_ID = 'usr_alex_sharma_01';

const POSTGRES_SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(191) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  target_role VARCHAR(120) NOT NULL DEFAULT 'Software Engineer',
  experience_level VARCHAR(64) NOT NULL DEFAULT '1-3 years',
  skills JSONB NOT NULL DEFAULT '[]'::jsonb,
  interview_goals JSONB NOT NULL DEFAULT '[]'::jsonb,
  readiness_score INTEGER NOT NULL DEFAULT 65,
  readiness_breakdown JSONB NOT NULL DEFAULT '{}'::jsonb,
  xp INTEGER NOT NULL DEFAULT 100,
  streak_days INTEGER NOT NULL DEFAULT 1,
  last_active_date TIMESTAMPTZ NULL,
  badges JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NULL
);

CREATE TABLE IF NOT EXISTS interviews (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role VARCHAR(120) NOT NULL,
  interview_type VARCHAR(64) NOT NULL,
  difficulty VARCHAR(64) NOT NULL,
  personality VARCHAR(64) NOT NULL,
  mode VARCHAR(32) NOT NULL DEFAULT 'Text',
  duration_minutes INTEGER NOT NULL DEFAULT 20,
  total_questions INTEGER NOT NULL DEFAULT 5,
  status VARCHAR(32) NOT NULL DEFAULT 'in_progress',
  current_difficulty_score INTEGER NOT NULL DEFAULT 2,
  questions JSONB NOT NULL DEFAULT '[]'::jsonb,
  overall_evaluation JSONB NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ NULL
);
CREATE INDEX IF NOT EXISTS idx_interviews_user_created ON interviews(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS job_descriptions (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL,
  company VARCHAR(150) NOT NULL DEFAULT 'Target Company',
  role VARCHAR(150) NOT NULL DEFAULT 'Software Engineer',
  raw_text TEXT NOT NULL,
  required_skills JSONB NOT NULL DEFAULT '[]'::jsonb,
  preferred_skills JSONB NOT NULL DEFAULT '[]'::jsonb,
  match_score INTEGER NOT NULL DEFAULT 0,
  matched_skills JSONB NOT NULL DEFAULT '[]'::jsonb,
  missing_skills JSONB NOT NULL DEFAULT '[]'::jsonb,
  gap_analysis JSONB NULL,
  recommendations JSONB NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_job_user_created ON job_descriptions(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS preparation_plans (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  detected_weaknesses JSONB NOT NULL DEFAULT '[]'::jsonb,
  days JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS questions (
  id VARCHAR(64) PRIMARY KEY,
  role VARCHAR(120) NOT NULL,
  topic VARCHAR(120) NOT NULL,
  subtopic VARCHAR(120) NULL,
  category VARCHAR(64) NOT NULL,
  difficulty VARCHAR(32) NOT NULL,
  difficulty_level INTEGER NOT NULL DEFAULT 2,
  question TEXT NOT NULL,
  expected_concepts JSONB NOT NULL DEFAULT '[]'::jsonb,
  sample_answer TEXT NULL,
  follow_ups JSONB NOT NULL DEFAULT '[]'::jsonb
);
CREATE INDEX IF NOT EXISTS idx_questions_category_diff ON questions(category, difficulty);

CREATE TABLE IF NOT EXISTS question_bookmarks (
  user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_id VARCHAR(64) NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, question_id)
);

CREATE TABLE IF NOT EXISTS coding_problems (
  id VARCHAR(64) PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  difficulty VARCHAR(32) NOT NULL,
  category VARCHAR(120) NOT NULL,
  acceptance_rate VARCHAR(32) NULL,
  function_name VARCHAR(120) NULL,
  description TEXT NOT NULL,
  examples JSONB NOT NULL DEFAULT '[]'::jsonb,
  starter_code JSONB NOT NULL DEFAULT '{}'::jsonb,
  test_cases TEXT NOT NULL,
  optimal_complexity JSONB NOT NULL DEFAULT '{}'::jsonb,
  hints JSONB NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS coding_submissions (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  problem_id VARCHAR(64) NOT NULL,
  problem_title VARCHAR(200) NOT NULL,
  language VARCHAR(32) NOT NULL,
  code TEXT NOT NULL,
  status VARCHAR(32) NOT NULL,
  test_results JSONB NOT NULL DEFAULT '[]'::jsonb,
  evaluation JSONB NOT NULL DEFAULT '{}'::jsonb,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_submissions_user ON coding_submissions(user_id, submitted_at DESC);

CREATE TABLE IF NOT EXISTS resumes (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  file_name VARCHAR(255) NOT NULL,
  raw_text TEXT NOT NULL,
  parsed_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  summary TEXT NULL,
  generated_questions JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_resumes_user_created ON resumes(user_id, created_at DESC);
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

export class PostgresDbService {
  constructor() {
    this.pool = null;
    this.initPromise = null;
    this.engineName = 'PostgreSQL';
  }

  async init() {
    if (this.pool) return this.pool;
    if (this.initPromise) return this.initPromise;

    this.initPromise = (async () => {
      const connectionString =
        process.env.POSTGRES_URL ||
        process.env.DATABASE_URL_UNPOOLED ||
        process.env.DATABASE_URL;

      if (!connectionString) {
        throw new Error('POSTGRES_URL / DATABASE_URL is not configured.');
      }

      const parsed = new URL(connectionString);
      const isLocal = ['127.0.0.1', 'localhost'].includes(parsed.hostname);

      this.pool = new Pool({
        connectionString,
        ssl: isLocal ? undefined : { rejectUnauthorized: false },
        max: process.env.VERCEL ? 5 : 10,
        connectionTimeoutMillis: 8000
      });

      await this.pool.query(POSTGRES_SCHEMA_SQL);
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

    const qRes = await pool.query('SELECT COUNT(*)::int AS cnt FROM questions');
    if (qRes.rows[0].cnt < seedQuestions.length) {
      for (const q of seedQuestions) {
        await pool.query(
          `INSERT INTO questions (id, role, topic, subtopic, category, difficulty, difficulty_level, question, expected_concepts, sample_answer, follow_ups)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10, $11::jsonb)
           ON CONFLICT (id) DO NOTHING`,
          [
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
          ]
        );
      }
    }

    const cRes = await pool.query('SELECT COUNT(*)::int AS cnt FROM coding_problems');
    if (cRes.rows[0].cnt === 0) {
      for (let i = 0; i < codingProblems.length; i++) {
        const p = codingProblems[i];
        await pool.query(
          `INSERT INTO coding_problems (id, title, difficulty, category, acceptance_rate, function_name, description, examples, starter_code, test_cases, optimal_complexity, hints, sort_order)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9::jsonb, $10, $11::jsonb, $12::jsonb, $13)
           ON CONFLICT (id) DO NOTHING`,
          [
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
            i + 1
          ]
        );
      }
    }

    const demoRes = await pool.query('SELECT id FROM users WHERE id = $1', [DEMO_USER_ID]);
    if (demoRes.rows.length === 0) {
      const defaultPasswordHash = bcrypt.hashSync('demo12345', 10);
      const demoBadges = [
        { id: 'badge_first_interview', name: 'First Step', icon: 'Target', unlockedAt: new Date(Date.now() - 6 * 86400000) },
        { id: 'badge_7_streak', name: '7-Day Streak Master', icon: 'Flame', unlockedAt: new Date() },
        { id: 'badge_tech_expert', name: 'Algorithm Ace', icon: 'Code', unlockedAt: new Date(Date.now() - 2 * 86400000) },
        { id: 'badge_star_pro', name: 'STAR Storyteller', icon: 'Award', unlockedAt: new Date(Date.now() - 4 * 86400000) }
      ];

      await pool.query(
        `INSERT INTO users (id, name, email, password, target_role, experience_level, skills, interview_goals, readiness_score, readiness_breakdown, xp, streak_days, last_active_date, badges, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8::jsonb, $9, $10::jsonb, $11, $12, $13, $14::jsonb, $15)
         ON CONFLICT (id) DO NOTHING`,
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
          new Date(),
          JSON.stringify(demoBadges),
          new Date(Date.now() - 14 * 86400000)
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
            betterAnswer: 'ArrayList is backed by an array with O(1) random access and superior CPU cache locality. LinkedList stores nodes with two pointers each, adding 24-32 bytes overhead per element.',
            interviewerPerspective: 'Demonstrates strong foundational memory and data structure knowledge.',
            mistakeExplanation: { missing: ['Pointer overhead comparison'], incorrect: [], whyItMatters: 'Illustrates low-level hardware memory awareness', howToImprove: 'Discuss 64-bit JVM object header and reference sizes.' }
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
          'Refine STAR answers for behavioral conflict resolution'
        ]
      };

      const threeDaysAgo = new Date(Date.now() - 3 * 86400000);
      await pool.query(
        `INSERT INTO interviews (id, user_id, role, interview_type, difficulty, personality, mode, duration_minutes, total_questions, status, current_difficulty_score, questions, overall_evaluation, created_at, completed_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12::jsonb, $13::jsonb, $14, $15)
         ON CONFLICT (id) DO NOTHING`,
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
        { dayNumber: 1, topic: 'SQL Joins & Index Optimization', description: 'Master B-Tree index ordering and EXPLAIN query plans.', completed: true, tasks: [{ id: 't1_1', title: 'Complete 5 SQL query optimization drills', type: 'practice', completed: true }] },
        { dayNumber: 2, topic: 'React Performance & Concurrent Mode', description: 'Virtual DOM reconciliation and memoization trade-offs.', completed: true, tasks: [{ id: 't2_1', title: 'Practice React hooks rendering questions', type: 'questions', completed: true }] },
        { dayNumber: 3, topic: 'Behavioral & Conflict Resolution (STAR)', description: 'Structure high-impact STAR stories.', completed: true, tasks: [{ id: 't3_1', title: 'Complete a 15-min Behavioral Mock Interview', type: 'interview', completed: true }] },
        { dayNumber: 4, topic: 'Distributed Systems & Caching Strategies', description: 'Cache-aside, write-through, and Redis partitioning.', completed: false, tasks: [{ id: 't4_1', title: 'Design a high-throughput URL shortener', type: 'system_design', completed: false }] },
        { dayNumber: 5, topic: 'Data Structures & Tree Traversals', description: 'Solve Medium/Hard Binary Tree and Graph problems.', completed: false, tasks: [{ id: 't5_1', title: 'Solve 2 Graph/Tree coding challenges', type: 'coding', completed: false }] },
        { dayNumber: 6, topic: 'Stress & Strict Interview Simulation', description: 'Practice answering under strict interviewer follow-ups.', completed: false, tasks: [{ id: 't6_1', title: 'Complete a 20-min Stress Mode Mock Interview', type: 'interview', completed: false }] },
        { dayNumber: 7, topic: 'Final Full-Length Mock Interview & Review', description: 'Calibrate final readiness score.', completed: false, tasks: [{ id: 't7_1', title: 'Full 30-min Mock Interview', type: 'interview', completed: false }] }
      ];

      await pool.query(
        `INSERT INTO preparation_plans (id, user_id, title, detected_weaknesses, days, updated_at)
         VALUES ($1, $2, $3, $4::jsonb, $5::jsonb, $6)
         ON CONFLICT (id) DO NOTHING`,
        [
          'plan_alex_01',
          DEMO_USER_ID,
          '7-Day Personalized Full-Stack Preparation Plan',
          JSON.stringify(['Complex SQL Joins & Window Functions', 'Behavioral STAR Action Detailing', 'Distributed System Consensus']),
          JSON.stringify(demoDays),
          new Date()
        ]
      );

      await pool.query(
        'INSERT INTO question_bookmarks (user_id, question_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [DEMO_USER_ID, 'tech-backend-01']
      );
    }
  }

  async findUserByEmail(email) {
    if (!email) return null;
    const pool = await this.getPool();
    const normalized = email.trim().toLowerCase();
    const res = await pool.query('SELECT * FROM users WHERE LOWER(email) = $1 LIMIT 1', [normalized]);
    return mapUserRow(res.rows[0]);
  }

  async findUserById(id) {
    if (!id) return null;
    const pool = await this.getPool();
    const res = await pool.query('SELECT * FROM users WHERE id = $1 LIMIT 1', [id]);
    return mapUserRow(res.rows[0]);
  }

  async createUser(userData) {
    const pool = await this.getPool();
    const id = `usr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const now = new Date();
    const skills = userData.skills || ['JavaScript', 'React', 'Node.js'];
    const goals = userData.interviewGoals || ['Prepare for upcoming interviews'];
    const breakdown = { technical: 68, communication: 64, problemSolving: 66, confidence: 60, clarity: 67 };
    const badges = [{ id: 'badge_welcome', name: 'Welcome Aboard', icon: 'Sparkles', unlockedAt: now }];

    await pool.query(
      `INSERT INTO users (id, name, email, password, target_role, experience_level, skills, interview_goals, readiness_score, readiness_breakdown, xp, streak_days, last_active_date, badges, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8::jsonb, $9, $10::jsonb, $11, $12, $13, $14::jsonb, $15)`,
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
      params.push(mapping.json ? JSON.stringify(val) : mapping.datetime ? new Date(val) : val);
      setClauses.push(`${mapping.col} = $${params.length}${mapping.json ? '::jsonb' : ''}`);
    }

    if (setClauses.length === 0) return this.findUserById(id);

    params.push(new Date());
    setClauses.push(`updated_at = $${params.length}`);
    params.push(id);

    await pool.query(`UPDATE users SET ${setClauses.join(', ')} WHERE id = $${params.length}`, params);
    return this.findUserById(id);
  }

  async createInterview(interviewData) {
    const pool = await this.getPool();
    const id = `int_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const status = interviewData.status || 'in_progress';
    const currentDifficultyScore =
      interviewData.currentDifficultyScore ??
      (interviewData.difficulty === 'Easy' ? 1 : interviewData.difficulty === 'Hard' ? 3 : 2);
    const createdAt = interviewData.createdAt ? new Date(interviewData.createdAt) : new Date();

    await pool.query(
      `INSERT INTO interviews (id, user_id, role, interview_type, difficulty, personality, mode, duration_minutes, total_questions, status, current_difficulty_score, questions, overall_evaluation, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12::jsonb, $13::jsonb, $14)`,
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
    const res = await pool.query('SELECT * FROM interviews WHERE id = $1 LIMIT 1', [id]);
    return mapInterviewRow(res.rows[0]);
  }

  async listUserInterviews(userId) {
    const pool = await this.getPool();
    const res = await pool.query('SELECT * FROM interviews WHERE user_id = $1 ORDER BY created_at DESC', [userId]);
    return res.rows.map(mapInterviewRow);
  }

  async updateInterview(id, updates) {
    const pool = await this.getPool();
    const setClauses = [];
    const params = [];

    if (updates.status !== undefined) {
      params.push(updates.status);
      setClauses.push(`status = $${params.length}`);
    }
    if (updates.currentDifficultyScore !== undefined) {
      params.push(updates.currentDifficultyScore);
      setClauses.push(`current_difficulty_score = $${params.length}`);
    }
    if (updates.questions !== undefined) {
      params.push(JSON.stringify(updates.questions));
      setClauses.push(`questions = $${params.length}::jsonb`);
    }
    if (updates.overallEvaluation !== undefined) {
      params.push(JSON.stringify(updates.overallEvaluation));
      setClauses.push(`overall_evaluation = $${params.length}::jsonb`);
    }
    if (updates.completedAt !== undefined) {
      params.push(new Date(updates.completedAt));
      setClauses.push(`completed_at = $${params.length}`);
    }

    if (setClauses.length > 0) {
      params.push(id);
      await pool.query(`UPDATE interviews SET ${setClauses.join(', ')} WHERE id = $${params.length}`, params);
    }
    return this.getInterviewById(id);
  }

  async saveJobDescription(jobData) {
    const pool = await this.getPool();
    const id = `jd_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    await pool.query(
      `INSERT INTO job_descriptions (id, user_id, company, role, raw_text, required_skills, preferred_skills, match_score, matched_skills, missing_skills, gap_analysis, recommendations, created_at)
       VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7::jsonb, $8, $9::jsonb, $10::jsonb, $11::jsonb, $12::jsonb, $13)`,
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
        new Date()
      ]
    );

    const res = await pool.query('SELECT * FROM job_descriptions WHERE id = $1 LIMIT 1', [id]);
    return mapJobRow(res.rows[0]);
  }

  async getJobDescriptionByUserId(userId) {
    const pool = await this.getPool();
    const res = await pool.query('SELECT * FROM job_descriptions WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1', [userId]);
    return mapJobRow(res.rows[0]);
  }

  async getPreparationPlan(userId) {
    const pool = await this.getPool();
    const res = await pool.query('SELECT * FROM preparation_plans WHERE user_id = $1 LIMIT 1', [userId]);
    return mapPlanRow(res.rows[0]);
  }

  async savePreparationPlan(userId, planData) {
    const pool = await this.getPool();
    const id = `plan_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    await pool.query(
      `INSERT INTO preparation_plans (id, user_id, title, detected_weaknesses, days, updated_at)
       VALUES ($1, $2, $3, $4::jsonb, $5::jsonb, $6)
       ON CONFLICT (user_id) DO UPDATE SET
         title = EXCLUDED.title,
         detected_weaknesses = EXCLUDED.detected_weaknesses,
         days = EXCLUDED.days,
         updated_at = EXCLUDED.updated_at`,
      [
        id,
        userId,
        planData.title || '7-Day Preparation Plan',
        JSON.stringify(planData.detectedWeaknesses || []),
        JSON.stringify(planData.days || []),
        new Date()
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
    await pool.query('UPDATE preparation_plans SET days = $1::jsonb, updated_at = $2 WHERE user_id = $3', [
      JSON.stringify(plan.days),
      new Date(),
      userId
    ]);
    return this.getPreparationPlan(userId);
  }

  async getAllQuestions() {
    const pool = await this.getPool();
    const res = await pool.query('SELECT * FROM questions');
    return res.rows.map(mapQuestionRow);
  }

  async getBookmarkedQuestionIds(userId) {
    if (!userId) return [];
    const pool = await this.getPool();
    const res = await pool.query('SELECT question_id FROM question_bookmarks WHERE user_id = $1', [userId]);
    return res.rows.map((r) => r.question_id);
  }

  async toggleBookmark(userId, questionId) {
    const pool = await this.getPool();
    const existing = await pool.query(
      'SELECT 1 FROM question_bookmarks WHERE user_id = $1 AND question_id = $2 LIMIT 1',
      [userId, questionId]
    );

    if (existing.rows.length > 0) {
      await pool.query('DELETE FROM question_bookmarks WHERE user_id = $1 AND question_id = $2', [userId, questionId]);
      return { bookmarked: false };
    }

    await pool.query('INSERT INTO question_bookmarks (user_id, question_id) VALUES ($1, $2)', [userId, questionId]);
    return { bookmarked: true };
  }

  async getCodingProblems() {
    const pool = await this.getPool();
    const res = await pool.query('SELECT * FROM coding_problems ORDER BY sort_order ASC, id ASC');
    return res.rows.map(mapCodingProblemRow);
  }

  async getCodingProblemById(id) {
    const pool = await this.getPool();
    const res = await pool.query('SELECT * FROM coding_problems WHERE id = $1 LIMIT 1', [id]);
    return mapCodingProblemRow(res.rows[0]);
  }

  async saveCodingSubmission(submission) {
    const pool = await this.getPool();
    const id = `sub_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    await pool.query(
      `INSERT INTO coding_submissions (id, user_id, problem_id, problem_title, language, code, status, test_results, evaluation, submitted_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9::jsonb, $10)`,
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
        new Date()
      ]
    );

    const res = await pool.query('SELECT * FROM coding_submissions WHERE id = $1 LIMIT 1', [id]);
    return mapCodingSubmissionRow(res.rows[0]);
  }

  async saveResume(resumeData) {
    const pool = await this.getPool();
    const id = `res_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    await pool.query(
      `INSERT INTO resumes (id, user_id, file_name, raw_text, parsed_data, summary, generated_questions, created_at)
       VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7::jsonb, $8)`,
      [
        id,
        resumeData.userId,
        resumeData.fileName,
        resumeData.rawText,
        JSON.stringify(resumeData.parsedData || {}),
        resumeData.summary || null,
        JSON.stringify(resumeData.generatedQuestions || []),
        new Date()
      ]
    );

    const res = await pool.query('SELECT * FROM resumes WHERE id = $1 LIMIT 1', [id]);
    return mapResumeRow(res.rows[0]);
  }

  async getResumeByUserId(userId) {
    const pool = await this.getPool();
    const res = await pool.query('SELECT * FROM resumes WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1', [userId]);
    return mapResumeRow(res.rows[0]);
  }
}
