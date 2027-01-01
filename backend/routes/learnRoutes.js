const express = require("express");
const { pool } = require("../config/postgres");
const { authMiddleware } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authMiddleware);

// GET /api/learn/courses/:slug
// Returns modules, lessons, slides, quiz questions (no answers),
// and this student's progress with locked/available/completed status.
router.get("/courses/:slug", async (req, res) => {
  try {
    const studentId = String(req.user.id);

    const courseResult = await pool.query(
      "SELECT * FROM learn_courses WHERE slug = $1",
      [req.params.slug]
    );

    if (courseResult.rows.length === 0) {
      return res.status(404).json({ message: "Course not found" });
    }

    const course = courseResult.rows[0];

    const modulesResult = await pool.query(
      "SELECT * FROM learn_modules WHERE course_id = $1 ORDER BY position ASC",
      [course.id]
    );

    const modules = [];

    for (const mod of modulesResult.rows) {
      const lessonsResult = await pool.query(
        `SELECT l.*,
                EXISTS (
                  SELECT 1 FROM learn_lesson_progress p
                  WHERE p.lesson_id = l.id AND p.student_id = $2
                ) AS completed
         FROM learn_lessons l
         WHERE l.module_id = $1
         ORDER BY l.position ASC`,
        [mod.id, studentId]
      );

      const lessons = [];

      for (const lesson of lessonsResult.rows) {
        const slidesResult = await pool.query(
          "SELECT image_url FROM learn_lesson_slides WHERE lesson_id = $1 ORDER BY position ASC",
          [lesson.id]
        );

        lessons.push({
          id: lesson.id,
          position: lesson.position,
          title: lesson.title,
          duration: lesson.duration,
          videoProvider: lesson.video_provider,
          videoId: lesson.video_id,
          slides: slidesResult.rows.map((row) => row.image_url),
          notes: lesson.notes,
          completed: lesson.completed,
          status: "locked",
        });
      }

      const quizResult = await pool.query(
        "SELECT id, position, question, options FROM learn_quiz_questions WHERE module_id = $1 ORDER BY position ASC",
        [mod.id]
      );

      const quizPassedResult = await pool.query(
        `SELECT EXISTS (
           SELECT 1 FROM learn_quiz_attempts
           WHERE student_id = $1 AND module_id = $2 AND passed = TRUE
         ) AS passed`,
        [studentId, mod.id]
      );

      const assignmentResult = await pool.query(
        `SELECT EXISTS (
           SELECT 1 FROM learn_assignment_submissions
           WHERE student_id = $1 AND module_id = $2
         ) AS submitted`,
        [studentId, mod.id]
      );

      modules.push({
        id: mod.id,
        position: mod.position,
        title: mod.title,
        description: mod.description,
        isFree: mod.is_free,
        status: "locked",
        lessons,
        quiz: quizResult.rows.map((row) => ({
          id: row.id,
          question: row.question,
          options: row.options,
        })),
        quizPassed: quizPassedResult.rows[0].passed,
        assignmentTitle: mod.assignment_title,
        assignmentPrompt: mod.assignment_prompt,
        assignmentSubmitted: assignmentResult.rows[0].submitted,
      });
    }

    // Compute unlocking: module unlocks when previous module
    // lessons + quiz + assignment are complete.
    for (let i = 0; i < modules.length; i++) {
      const mod = modules[i];
      const previous = modules[i - 1];

      const previousDone =
        i === 0 ||
        (previous.lessons.length > 0 &&
          previous.lessons.every((lesson) => lesson.completed) &&
          (previous.quiz.length === 0 || previous.quizPassed) &&
          previous.assignmentSubmitted);

      const moduleDone =
        mod.lessons.length > 0 &&
        mod.lessons.every((lesson) => lesson.completed) &&
        (mod.quiz.length === 0 || mod.quizPassed) &&
        mod.assignmentSubmitted;

      mod.status = moduleDone ? "completed" : previousDone ? "available" : "locked";

      for (let j = 0; j < mod.lessons.length; j++) {
        const lesson = mod.lessons[j];
        const previousLessonDone = j === 0 || mod.lessons[j - 1].completed;

        lesson.status = lesson.completed
          ? "completed"
          : mod.status !== "locked" && previousLessonDone
            ? "available"
            : "locked";
      }

    }

    for (const mod of modules) {
      for (const lesson of mod.lessons) {
        delete lesson.completed;
      }
    }

    return res.json({
      course: {
        id: course.id,
        slug: course.slug,
        title: course.title,
        description: course.description,
      },
      modules,
    });
  } catch (error) {
    console.error("Learn course error:", error.message);
    return res.status(500).json({ message: "Failed to load course" });
  }
});

// POST /api/learn/lessons/:lessonId/complete
router.post("/lessons/:lessonId/complete", async (req, res) => {
  try {
    await pool.query(
      `INSERT INTO learn_lesson_progress (student_id, lesson_id)
       VALUES ($1, $2)
       ON CONFLICT (student_id, lesson_id) DO NOTHING`,
      [String(req.user.id), req.params.lessonId]
    );

    return res.json({ message: "Lesson completed" });
  } catch (error) {
    console.error("Complete lesson error:", error.message);
    return res.status(500).json({ message: "Failed to save progress" });
  }
});

// POST /api/learn/modules/:moduleId/quiz
// Body: { answers: { questionId: selectedIndex } }
router.post("/modules/:moduleId/quiz", async (req, res) => {
  try {
    const answers = req.body.answers || {};

    const questionsResult = await pool.query(
      "SELECT id, correct_index FROM learn_quiz_questions WHERE module_id = $1 ORDER BY position ASC",
      [req.params.moduleId]
    );

    if (questionsResult.rows.length === 0) {
      return res.status(400).json({ message: "No quiz for this module" });
    }

    const correct = questionsResult.rows.filter(
      (question) => Number(answers[question.id]) === question.correct_index
    ).length;

    const score = Math.round((correct / questionsResult.rows.length) * 100);
    const passed = score >= 70;

    await pool.query(
      `INSERT INTO learn_quiz_attempts (student_id, module_id, score, passed)
       VALUES ($1, $2, $3, $4)`,
      [String(req.user.id), req.params.moduleId, score, passed]
    );

    return res.json({ score, passed });
  } catch (error) {
    console.error("Quiz submit error:", error.message);
    return res.status(500).json({ message: "Failed to submit quiz" });
  }
});

// POST /api/learn/modules/:moduleId/assignment
// Body: { content: "..." }
router.post("/modules/:moduleId/assignment", async (req, res) => {
  try {
    const content = String(req.body.content || "").trim();

    if (content.length < 50) {
      return res.status(400).json({
        message: "Assignment is too short. Write at least 50 characters.",
      });
    }

    await pool.query(
      `INSERT INTO learn_assignment_submissions (student_id, module_id, content)
       VALUES ($1, $2, $3)
       ON CONFLICT (student_id, module_id)
       DO UPDATE SET content = EXCLUDED.content, created_at = NOW()`,
      [String(req.user.id), req.params.moduleId, content]
    );

    return res.json({ message: "Assignment submitted" });
  } catch (error) {
    console.error("Assignment submit error:", error.message);
    return res.status(500).json({ message: "Failed to submit assignment" });
  }
});

// GET /api/learn/lessons/:lessonId/discussions
router.get("/lessons/:lessonId/discussions", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, author_name, message, created_at
       FROM learn_discussions
       WHERE lesson_id = $1
       ORDER BY created_at ASC`,
      [req.params.lessonId]
    );

    return res.json({
      discussions: result.rows.map((row) => ({
        id: row.id,
        author: row.author_name,
        message: row.message,
        createdAt: row.created_at,
      })),
    });
  } catch (error) {
    console.error("Discussion load error:", error.message);
    return res.status(500).json({ message: "Failed to load discussions" });
  }
});

// POST /api/learn/lessons/:lessonId/discussions
// Body: { message: "..." }
router.post("/lessons/:lessonId/discussions", async (req, res) => {
  try {
    const message = String(req.body.message || "").trim();

    if (!message) {
      return res.status(400).json({ message: "Message is required" });
    }

    const authorName = req.user.role === "admin" ? "Instructor" : "Student";

    const result = await pool.query(
      `INSERT INTO learn_discussions (lesson_id, student_id, author_name, message)
       VALUES ($1, $2, $3, $4)
       RETURNING id, author_name, message, created_at`,
      [req.params.lessonId, String(req.user.id), authorName, message]
    );

    const row = result.rows[0];

    return res.status(201).json({
      discussion: {
        id: row.id,
        author: row.author_name,
        message: row.message,
        createdAt: row.created_at,
      },
    });
  } catch (error) {
    console.error("Discussion post error:", error.message);
    return res.status(500).json({ message: "Failed to post discussion" });
  }
});

module.exports = router;