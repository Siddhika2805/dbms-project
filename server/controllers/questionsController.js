import { db } from '../services/mysqlDbService.js';
import { evaluateCandidateAnswer } from '../services/ai/evaluationEngine.js';

export async function getQuestions(req, res) {
  try {
    const { topic, difficulty, role, category, search } = req.query;
    let questions = await db.getAllQuestions();
    const bookmarkedIds = await db.getBookmarkedQuestionIds(req.user?._id);

    const clean = (val) => (val && val !== 'All' && val !== 'undefined' && val !== 'null' ? val : null);
    const catFilter = clean(category);
    const topicFilter = clean(topic);
    const diffFilter = clean(difficulty);
    const roleFilter = clean(role);
    const searchFilter = clean(search);

    if (catFilter) {
      questions = questions.filter(q => q.category?.toLowerCase() === catFilter.toLowerCase());
    }

    if (topicFilter) {
      questions = questions.filter(q => q.topic?.toLowerCase().includes(topicFilter.toLowerCase()));
    }

    if (diffFilter) {
      questions = questions.filter(q => q.difficulty?.toLowerCase() === diffFilter.toLowerCase());
    }

    if (roleFilter) {
      questions = questions.filter(q => q.role === 'All' || q.role?.toLowerCase().includes(roleFilter.toLowerCase()));
    }

    if (searchFilter && searchFilter.trim()) {
      const s = searchFilter.toLowerCase();
      questions = questions.filter(q =>
        q.question.toLowerCase().includes(s) ||
        q.topic.toLowerCase().includes(s) ||
        q.sampleAnswer?.toLowerCase().includes(s)
      );
    }

    const decorated = questions.map(q => ({
      ...q,
      isBookmarked: bookmarkedIds.includes(q.id)
    }));

    res.json({
      success: true,
      count: decorated.length,
      questions: decorated
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export async function toggleBookmark(req, res) {
  try {
    const { questionId } = req.params;
    const result = await db.toggleBookmark(req.user._id, questionId);
    res.json({ success: true, ...result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export async function getBookmarked(req, res) {
  try {
    const bookmarkedIds = await db.getBookmarkedQuestionIds(req.user._id);
    const questions = (await db.getAllQuestions())
      .filter(q => bookmarkedIds.includes(q.id))
      .map(q => ({ ...q, isBookmarked: true }));

    res.json({ success: true, questions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export async function practiceAnswer(req, res) {
  try {
    const { questionText, candidateAnswer, topic, difficulty, customApiKey } = req.body;

    if (!candidateAnswer || candidateAnswer.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Please provide an answer' });
    }

    const evaluation = await evaluateCandidateAnswer({
      questionText,
      candidateAnswer,
      topic: topic || "Technical",
      difficultyLevel: difficulty === "Hard" ? 3 : difficulty === "Easy" ? 1 : 2,
      personality: "Professional",
      interviewType: "Technical"
    }, customApiKey);

    // Award XP if authenticated and answer earned > 0
    if (req.user && req.user._id && evaluation.score > 0) {
      const user = await db.findUserById(req.user._id);
      if (user) {
        await db.updateUser(user._id, { xp: (user.xp || 0) + 20 });
      }
    }

    res.json({
      success: true,
      message: 'Practice response evaluated',
      evaluation
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}
