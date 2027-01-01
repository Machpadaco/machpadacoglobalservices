require("dotenv").config();
const fs = require("fs");
const path = require("path");
const { pool } = require("../config/postgres");

async function seed() {
  const schema = fs.readFileSync(path.join(__dirname, "learnSchema.sql"), "utf8");
  await pool.query(schema);
  console.log("✅ Learn tables ready");

  const courseResult = await pool.query(
    `INSERT INTO learn_courses (slug, title, description)
     VALUES ($1, $2, $3)
     ON CONFLICT (slug) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description
     RETURNING id`,
    [
      "software-development",
      "Software & Web Development",
      "Build real websites and web applications step by step.",
    ]
  );
  const courseId = courseResult.rows[0].id;

  const modules = [
    {
      position: 1,
      title: "Module 1: Introduction to Software Development",
      description: "Understand software development, how the web works, and the tools developers use.",
      isFree: true,
      assignmentTitle: "Assignment 1: Frontend or Backend?",
      assignmentPrompt: "List 3 websites you use. For each, write one frontend feature and one backend feature. Minimum 50 characters.",
      lessons: [
        { position: 1, title: "1.1 What is Software Development?", duration: "Video", notes: "Software development is planning, building, testing, and maintaining applications that solve problems." },
        { position: 2, title: "1.2 Frontend, Backend and Databases", duration: "Video", notes: "Frontend is what user sees. Backend is server logic. Database stores data." },
        { position: 3, title: "1.3 Developer Tools Setup", duration: "Video", notes: "Install VS Code, Git, and create 【entity-GitHub¦canonical_name=GitHub】 account." },
      ],
      quiz: [
        { position: 1, question: "What does frontend mean?", options: ["Database storage", "What user sees and interacts with", "Server computer only"], correctIndex: 1 },
        { position: 2, question: "Which tool is used for code version control?", options: ["Git", "Photoshop", "Excel"], correctIndex: 0 },
        { position: 3, question: "Where is application data stored permanently?", options: ["Browser tab", "Database", "CSS file"], correctIndex: 1 },
      ],
    },
    {
      position: 2,
      title: "Module 2: HTML Fundamentals",
      description: "Build web page structure with headings, paragraphs, links, images, lists, and forms.",
      isFree: false,
      assignmentTitle: "Assignment 2",
      assignmentPrompt: "To be added.",
      lessons: [
        { position: 1, title: "2.1 Introduction to HTML", duration: "Coming soon", notes: "Content will be added when Module 2 videos and slides are ready." },
      ],
      quiz: [],
    },
  ];

  for (const mod of modules) {
    const moduleResult = await pool.query(
      `INSERT INTO learn_modules (course_id, position, title, description, is_free, assignment_title, assignment_prompt)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       ON CONFLICT (course_id, position) DO UPDATE SET
         title = EXCLUDED.title, description = EXCLUDED.description,
         is_free = EXCLUDED.is_free, assignment_title = EXCLUDED.assignment_title,
         assignment_prompt = EXCLUDED.assignment_prompt
       RETURNING id`,
      [courseId, mod.position, mod.title, mod.description, mod.isFree, mod.assignmentTitle, mod.assignmentPrompt]
    );
    const moduleId = moduleResult.rows[0].id;

    for (const lesson of mod.lessons) {
      await pool.query(
        `INSERT INTO learn_lessons (module_id, position, title, duration, notes)
         VALUES ($1,$2,$3,$4,$5)
         ON CONFLICT (module_id, position) DO UPDATE SET
           title = EXCLUDED.title, duration = EXCLUDED.duration, notes = EXCLUDED.notes`,
        [moduleId, lesson.position, lesson.title, lesson.duration, lesson.notes]
      );
    }

    for (const question of mod.quiz) {
      await pool.query(
        `INSERT INTO learn_quiz_questions (module_id, position, question, options, correct_index)
         VALUES ($1,$2,$3,$4,$5)
         ON CONFLICT (module_id, position) DO UPDATE SET
           question = EXCLUDED.question, options = EXCLUDED.options, correct_index = EXCLUDED.correct_index`,
        [moduleId, question.position, question.question, JSON.stringify(question.options), question.correctIndex]
      );
    }

    console.log(`✅ Seeded ${mod.title}`);
  }
}

seed()
  .then(async () => {
    console.log("🎉 Seed complete");
    await pool.end();
  })
  .catch(async (error) => {
    console.error("❌ Seed failed:", error.message);
    await pool.end();
    process.exit(1);
  });