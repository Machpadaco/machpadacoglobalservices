CREATE TABLE IF NOT EXISTS learn_courses (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS learn_modules (
  id SERIAL PRIMARY KEY,
  course_id INTEGER NOT NULL REFERENCES learn_courses(id) ON DELETE CASCADE,
  position INTEGER NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  is_free BOOLEAN NOT NULL DEFAULT FALSE,
  assignment_title TEXT NOT NULL DEFAULT '',
  assignment_prompt TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (course_id, position)
);

CREATE TABLE IF NOT EXISTS learn_lessons (
  id SERIAL PRIMARY KEY,
  module_id INTEGER NOT NULL REFERENCES learn_modules(id) ON DELETE CASCADE,
  position INTEGER NOT NULL,
  title TEXT NOT NULL,
  duration TEXT NOT NULL DEFAULT '',
  video_provider TEXT,
  video_id TEXT,
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (module_id, position)
);

CREATE TABLE IF NOT EXISTS learn_lesson_slides (
  id SERIAL PRIMARY KEY,
  lesson_id INTEGER NOT NULL REFERENCES learn_lessons(id) ON DELETE CASCADE,
  position INTEGER NOT NULL,
  image_url TEXT NOT NULL,
  UNIQUE (lesson_id, position)
);

CREATE TABLE IF NOT EXISTS learn_quiz_questions (
  id SERIAL PRIMARY KEY,
  module_id INTEGER NOT NULL REFERENCES learn_modules(id) ON DELETE CASCADE,
  position INTEGER NOT NULL,
  question TEXT NOT NULL,
  options JSONB NOT NULL,
  correct_index INTEGER NOT NULL,
  UNIQUE (module_id, position)
);

CREATE TABLE IF NOT EXISTS learn_lesson_progress (
  student_id TEXT NOT NULL,
  lesson_id INTEGER NOT NULL REFERENCES learn_lessons(id) ON DELETE CASCADE,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (student_id, lesson_id)
);

CREATE TABLE IF NOT EXISTS learn_quiz_attempts (
  id SERIAL PRIMARY KEY,
  student_id TEXT NOT NULL,
  module_id INTEGER NOT NULL REFERENCES learn_modules(id) ON DELETE CASCADE,
  score INTEGER NOT NULL,
  passed BOOLEAN NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS learn_assignment_submissions (
  id SERIAL PRIMARY KEY,
  student_id TEXT NOT NULL,
  module_id INTEGER NOT NULL REFERENCES learn_modules(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (student_id, module_id)
);

CREATE TABLE IF NOT EXISTS learn_discussions (
  id SERIAL PRIMARY KEY,
  lesson_id INTEGER NOT NULL REFERENCES learn_lessons(id) ON DELETE CASCADE,
  student_id TEXT NOT NULL,
  author_name TEXT NOT NULL DEFAULT 'Student',
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS learn_discussion_replies (
  id SERIAL PRIMARY KEY,
  discussion_id INTEGER NOT NULL REFERENCES learn_discussions(id) ON DELETE CASCADE,
  student_id TEXT NOT NULL,
  author_name TEXT NOT NULL DEFAULT 'Student',
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);