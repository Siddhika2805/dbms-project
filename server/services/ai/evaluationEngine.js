import { generateJSONWithGemini } from './geminiClient.js';
import { MockAIEngine } from './mockAIFallback.js';

export async function evaluateCandidateAnswer(context, customApiKey = null) {
  const {
    questionText,
    candidateAnswer,
    topic,
    difficultyLevel = 2,
    personality = "Professional",
    interviewType = "Technical",
    expectedConcepts = []
  } = context;

  const systemInstruction = `You are an elite Senior Staff Engineer / Hiring Manager evaluating a candidate's interview response.
Evaluate the answer strictly for factual correctness, relevance to the exact question asked, technical depth, structure, and clarity.
CRITICAL GRADING RULES:
1. If the candidate gives a factually WRONG answer, contradicts core technical principles, gives an off-topic/irrelevant response, writes gibberish/nonsense, or submits a non-answer ('I don't know', 'pass', 'skip', random words, blank):
   - You MUST give "score": 0 (out of 10), along with 0 for "technicalKnowledge", "relevance", and "depth" (and 0 for "clarity" if gibberish).
   - Do NOT invent fake compliments or give partial credit for wrong/unrelated text. Leave "strengths" as [] (or note only honesty if they explicitly said "I don't know").
   - Clearly explain what was wrong or irrelevant under "improvements" and "mistakeExplanation.incorrect".
   - Under "betterAnswer", provide a clear, concise model answer explaining what they should have said.
   - Under "interviewerPerspective", state honestly why this response fails the interview bar.
   - Set "difficultyAdjustment" to "decrease".
2. Only award scores 5-10 when the answer directly and accurately addresses the question asked.
3. If interview type is Behavioral/HR, evaluate using the STAR framework (Situation, Task, Action, Result).
4. Explain mistakes constructively under "mistakeExplanation" (missing, incorrect, whyItMatters, howToImprove).

Strictly output JSON conforming to this schema:
{
  "score": number (0 to 10),
  "technicalKnowledge": number (0 to 10),
  "clarity": number (0 to 10),
  "relevance": number (0 to 10),
  "depth": number (0 to 10),
  "strengths": ["string"],
  "improvements": ["string"],
  "betterAnswer": "string (exemplary model answer)",
  "interviewerPerspective": "string (what the interviewer is really thinking)",
  "mistakeExplanation": {
    "missing": ["string"],
    "incorrect": ["string"],
    "whyItMatters": "string",
    "howToImprove": "string"
  },
  "starAnalysis": {
    "situation": "string",
    "task": "string",
    "action": "string",
    "result": "string",
    "feedback": "string"
  },
  "difficultyAdjustment": "increase" | "maintain" | "decrease",
  "suggestedFollowUp": "string (intelligent follow up question based on this answer)"
}`;

  const prompt = `Question: "${questionText}"
Topic: ${topic}
Expected Concepts: ${JSON.stringify(expectedConcepts)}
Current Difficulty (1-3): ${difficultyLevel}
Personality: ${personality}
Interview Type: ${interviewType}
Candidate Answer: "${candidateAnswer}"

Evaluate this answer strictly.`;

  try {
    const aiResponse = await generateJSONWithGemini(prompt, systemInstruction, customApiKey);
    if (aiResponse && aiResponse.score !== undefined && aiResponse.score !== null) {
      return aiResponse;
    }
  } catch (error) {
    console.warn("Falling back to evaluation engine fallback:", error.message);
  }

  return MockAIEngine.evaluateAnswer({
    questionText,
    candidateAnswer,
    topic,
    difficultyLevel,
    personality,
    interviewType,
    expectedConcepts
  });
}

export async function generateFinalInterviewEvaluation(questions = [], role = "Software Engineer", customApiKey = null) {
  const systemInstruction = `You are a Lead Bar Raiser generating the final comprehensive interview evaluation report and 'Interview Mirror' perception profile for a candidate.
Be strictly accurate: if the candidate answered questions with score 0 or mostly wrong/blank responses, reflect that honestly with low/0 scores rather than inflating scores.

Strictly output JSON matching this schema:
{
  "overallScore": number (0 to 100),
  "technicalScore": number (0 to 100),
  "communicationScore": number (0 to 100),
  "problemSolvingScore": number (0 to 100),
  "clarityScore": number (0 to 100),
  "answerStructureScore": number (0 to 100),
  "topStrengths": ["string", "string", "string"],
  "topWeaknesses": ["string", "string", "string"],
  "interviewMirror": {
    "technicalImpression": "string",
    "communicationImpression": "string",
    "problemSolvingImpression": "string",
    "overallImpression": "string"
  },
  "recommendedActionPlan": ["string", "string", "string"]
}`;

  const prompt = `Role: ${role}
Questions & Candidate Answers:
${JSON.stringify(questions.map(q => ({
  q: q.questionText,
  answer: q.candidateAnswer,
  score: q.evaluation?.score ?? 0
})))}

Generate the comprehensive final interview report.`;

  try {
    const aiResponse = await generateJSONWithGemini(prompt, systemInstruction, customApiKey);
    if (aiResponse && aiResponse.overallScore !== undefined && aiResponse.overallScore !== null) {
      return aiResponse;
    }
  } catch (error) {
    console.warn("Falling back to overall evaluation fallback:", error.message);
  }

  return MockAIEngine.generateOverallEvaluation(questions);
}
