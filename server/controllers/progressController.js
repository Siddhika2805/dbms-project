import { db } from '../services/mysqlDbService.js';
import { generateJSONWithGemini } from '../services/ai/geminiClient.js';

export async function getDashboardData(req, res) {
  try {
    const user = req.user;
    const interviews = await db.listUserInterviews(user._id);
    const plan = await db.getPreparationPlan(user._id);

    // Compute aggregated weaknesses from all past interviews
    const allWeaknesses = new Set();
    const allStrengths = new Set();

    interviews.forEach(intv => {
      if (intv.overallEvaluation?.topWeaknesses) {
        intv.overallEvaluation.topWeaknesses.forEach(w => allWeaknesses.add(w));
      }
      if (intv.overallEvaluation?.topStrengths) {
        intv.overallEvaluation.topStrengths.forEach(s => allStrengths.add(s));
      }
    });

    const recentInterviews = interviews.slice(0, 5);
    const hasCompletedInterview = interviews.some(i => i.status === 'completed');

    res.json({
      success: true,
      dashboard: {
        user: {
          name: user.name,
          email: user.email,
          targetRole: user.targetRole,
          experienceLevel: user.experienceLevel,
          readinessScore: user.readinessScore ?? 0,
          readinessBreakdown: user.readinessBreakdown || {
            technical: 0,
            communication: 0,
            problemSolving: 0,
            confidence: 0,
            clarity: 0
          },
          xp: user.xp ?? 0,
          streakDays: user.streakDays ?? 0,
          badges: user.badges || []
        },
        recentInterviews,
        strengths: Array.from(allStrengths).slice(0, 5),
        weaknesses: Array.from(allWeaknesses).slice(0, 5),
        activePlan: plan,
        dailyRecommendation: hasCompletedInterview
          ? {
              title: "Practice 5 SQL optimization questions today",
              subtitle: "Targeting your identified weakness in Database Indexing",
              category: "DBMS & SQL",
              estimatedMinutes: 15
            }
          : {
              title: "Complete your first AI mock interview",
              subtitle: "Take an adaptive session to calibrate your readiness score, strengths, and focus areas.",
              category: "Mock Interview",
              estimatedMinutes: 15
            }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export async function getProgressAnalytics(req, res) {
  try {
    const user = req.user;
    const interviews = await db.listUserInterviews(user._id);

    const completedInterviews = interviews.filter(i => i.status === "completed");

    // Timeline data for Recharts line chart
    const timelineData = completedInterviews.map((inv, idx) => ({
      name: `Session ${completedInterviews.length - idx}`,
      date: new Date(inv.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      score: inv.overallEvaluation?.overallScore ?? 0,
      technical: inv.overallEvaluation?.technicalScore ?? 0,
      communication: inv.overallEvaluation?.communicationScore ?? 0,
      problemSolving: inv.overallEvaluation?.problemSolvingScore ?? 0
    })).reverse();

    // Radar Chart Data for Skill Polygons
    const radarData = [
      { subject: "Technical Depth", score: user.readinessBreakdown?.technical ?? 0, fullMark: 100 },
      { subject: "Communication", score: user.readinessBreakdown?.communication ?? 0, fullMark: 100 },
      { subject: "Problem Solving", score: user.readinessBreakdown?.problemSolving ?? 0, fullMark: 100 },
      { subject: "STAR Structure", score: user.readinessBreakdown?.clarity ?? 0, fullMark: 100 },
      { subject: "Confidence & Pace", score: user.readinessBreakdown?.confidence ?? 0, fullMark: 100 },
      { subject: "System Design", score: completedInterviews.length > 0 ? (user.readinessBreakdown?.technical ?? 0) : 0, fullMark: 100 }
    ];

    const stats = {
      totalInterviewsCompleted: completedInterviews.length,
      bestScore: timelineData.length > 0
        ? Math.max(...timelineData.map(d => d.score), user.readinessScore ?? 0)
        : 0,
      averageScore: timelineData.length > 0
        ? Math.round(timelineData.reduce((acc, curr) => acc + curr.score, 0) / timelineData.length)
        : 0,
      questionsPracticed: interviews.reduce((acc, curr) => acc + (curr.questions?.filter(q => q.candidateAnswer)?.length || 0), 0),
      streakDays: user.streakDays ?? 0,
      totalXP: user.xp ?? 0
    };

    res.json({
      success: true,
      timelineData,
      radarData,
      stats
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export async function getPreparationPlan(req, res) {
  try {
    const plan = await db.getPreparationPlan(req.user._id);
    res.json({ success: true, plan });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export async function updatePlanTask(req, res) {
  try {
    const { dayNumber, taskId, completed } = req.body;
    const plan = await db.updateTaskStatus(req.user._id, dayNumber, taskId, completed);
    res.json({ success: true, message: 'Task updated', plan });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export async function generatePreparationPlan(req, res) {
  try {
    const user = req.user;
    const { customApiKey } = req.body;
    const interviews = await db.listUserInterviews(user._id);

    const weaknesses = [];
    interviews.forEach(i => {
      if (i.overallEvaluation?.topWeaknesses) {
        weaknesses.push(...i.overallEvaluation.topWeaknesses);
      }
    });

    const uniqueWeaknesses = Array.from(new Set(weaknesses)).slice(0, 4);
    if (uniqueWeaknesses.length === 0) {
      uniqueWeaknesses.push("SQL Joins & Indexing", "STAR Behavioral Stories", "System Design Scalability");
    }

    const systemInstruction = `You are a Principal Engineering Career Coach. Generate a 7-day structured preparation roadmap based on candidate's detected weaknesses.

Strictly output JSON conforming to:
{
  "title": "string",
  "detectedWeaknesses": ["string"],
  "days": [
    {
      "dayNumber": number (1 to 7),
      "topic": "string",
      "description": "string",
      "completed": false,
      "tasks": [
        {
          "id": "string",
          "title": "string",
          "type": "practice" | "coding" | "interview" | "study",
          "completed": false
        }
      ]
    }
  ]
}`;

    const prompt = `Role: ${user.targetRole}
Detected Weaknesses: ${uniqueWeaknesses.join(', ')}
Generate a customized 7-day interview preparation roadmap.`;

    let generatedPlan = null;
    try {
      generatedPlan = await generateJSONWithGemini(prompt, systemInstruction, customApiKey);
    } catch (e) {
      console.warn("AI plan fallback:", e.message);
    }

    if (!generatedPlan || !generatedPlan.days) {
      generatedPlan = {
        title: `7-Day Personalized ${user.targetRole} Preparation Plan`,
        detectedWeaknesses: uniqueWeaknesses,
        days: [
          {
            dayNumber: 1,
            topic: uniqueWeaknesses[0] || "Core Data Structures & Complexity",
            description: "Review time and space complexity, arrays, hash tables, and pointers.",
            completed: false,
            tasks: [
              { id: "gen_t1_1", title: "Practice 5 algorithmic complexity questions", type: "practice", completed: false },
              { id: "gen_t1_2", title: "Solve Two Sum & Hash Map challenge", type: "coding", completed: false }
            ]
          },
          {
            dayNumber: 2,
            topic: uniqueWeaknesses[1] || "Database Indexing & Query Plans",
            description: "Master B-Tree index scan patterns and join performance.",
            completed: false,
            tasks: [
              { id: "gen_t2_1", title: "Review composite indexing and range scan caveats", type: "study", completed: false },
              { id: "gen_t2_2", title: "Answer 3 DBMS questions in Question Bank", type: "questions", completed: false }
            ]
          },
          {
            dayNumber: 3,
            topic: uniqueWeaknesses[2] || "Behavioral & STAR Method",
            description: "Frame personal experiences with concrete situations, tasks, actions, and quantifiable results.",
            completed: false,
            tasks: [
              { id: "gen_t3_1", title: "Conduct a 15-minute Behavioral Mock Interview in Voice Mode", type: "interview", completed: false }
            ]
          },
          {
            dayNumber: 4,
            topic: "System Architecture & Scalability",
            description: "Design high-throughput caches, rate limiters, and microservice communication.",
            completed: false,
            tasks: [
              { id: "gen_t4_1", title: "Review Redis cache-aside patterns and eviction policies", type: "study", completed: false }
            ]
          },
          {
            dayNumber: 5,
            topic: "Advanced Coding & Edge Cases",
            description: "Solve sliding window and stack-based parsing algorithms.",
            completed: false,
            tasks: [
              { id: "gen_t5_1", title: "Solve Valid Parentheses & Substring problems in Coding Studio", type: "coding", completed: false }
            ]
          },
          {
            dayNumber: 6,
            topic: "Stress & Strict Interview Simulation",
            description: "Build poise and sharp delivery under high-pressure interviewer personality.",
            completed: false,
            tasks: [
              { id: "gen_t6_1", title: "Complete a 20-minute Stress Interview session", type: "interview", completed: false }
            ]
          },
          {
            dayNumber: 7,
            topic: "Final Full-Length Mock Calibration",
            description: "Final comprehensive test to calibrate Readiness Score.",
            completed: false,
            tasks: [
              { id: "gen_t7_1", title: "Take 30-minute Adaptive Mock Interview", type: "interview", completed: false },
              { id: "gen_t7_2", title: "Review Interview Mirror feedback and final scores", type: "review", completed: false }
            ]
          }
        ]
      };
    }

    const savedPlan = await db.savePreparationPlan(user._id, generatedPlan);

    res.json({
      success: true,
      message: 'Personalized preparation plan generated successfully',
      plan: savedPlan
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}
