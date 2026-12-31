import { useState } from "react";
import ModuleCard from "./components/ModuleCard";
import YouTubePlayer from "./components/YouTubePlayer";
import { initialModules } from "./data/courseData";
import type { CourseModule, Lesson } from "./types/course";

type Tab = "slides" | "notes" | "discussion" | "quiz" | "assignment";

type DiscussionPost = {
  id: number;
  lessonKey: string;
  author: string;
  message: string;
};

function App() {
  const [modules, setModules] = useState<CourseModule[]>(initialModules);
  const [selectedModuleId, setSelectedModuleId] = useState<number | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<Tab>("slides");
  const [slideIndex, setSlideIndex] = useState<number>(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizResult, setQuizResult] = useState<string>("");
  const [assignmentText, setAssignmentText] = useState<string>("");
  const [discussionText, setDiscussionText] = useState<string>("");
  const [discussions, setDiscussions] = useState<DiscussionPost[]>([]);

  const selectedModule: CourseModule | undefined = modules.find(
    (module: CourseModule) => module.id === selectedModuleId
  );

  const selectedLesson: Lesson | undefined = selectedModule?.lessons.find(
    (lesson: Lesson) => lesson.id === selectedLessonId
  );

  const completedModules: number = modules.filter(
    (module: CourseModule) => module.status === "completed"
  ).length;

  const progressPercent: number =
    modules.length === 0 ? 0 : Math.round((completedModules / modules.length) * 100);

  function checkUnlock(updated: CourseModule[]): CourseModule[] {
    const unlocked: CourseModule[] = updated.map(
      (module: CourseModule, index: number): CourseModule => {
        const previous: CourseModule | undefined = updated[index - 1];
        const previousDone: boolean =
          previous !== undefined &&
          previous.lessons.every((lesson: Lesson) => lesson.status === "completed") &&
          previous.quizPassed &&
          previous.assignmentSubmitted;

        if (index > 0 && previousDone && module.status === "locked") {
          const lessons: Lesson[] = module.lessons.map(
            (lesson: Lesson, lessonIndex: number): Lesson =>
              lessonIndex === 0 && lesson.status === "locked"
                ? { ...lesson, status: "available" }
                : lesson
          );

          return { ...module, status: "available", lessons };
        }

        return module;
      }
    );

    const completed: CourseModule[] = unlocked.map(
      (module: CourseModule): CourseModule => {
        const done: boolean =
          module.lessons.length > 0 &&
          module.lessons.every((lesson: Lesson) => lesson.status === "completed") &&
          module.quizPassed &&
          module.assignmentSubmitted;

        return done ? { ...module, status: "completed" } : module;
      }
    );

    return completed;
  }

  function handleStart(moduleId: number): void {
    setSelectedModuleId(moduleId);
    setSelectedLessonId(1);
    setActiveTab("slides");
    setSlideIndex(0);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleCompleteLesson(): void {
    if (!selectedModule || !selectedLesson) return;

    const updated: CourseModule[] = modules.map((module: CourseModule): CourseModule => {
      if (module.id !== selectedModule.id) return module;

      const lessons: Lesson[] = module.lessons.map((lesson: Lesson): Lesson => {
        if (lesson.id === selectedLesson.id) {
          return { ...lesson, status: "completed" };
        }
        if (lesson.id === selectedLesson.id + 1 && lesson.status === "locked") {
          return { ...lesson, status: "available" };
        }
        return lesson;
      });

      return { ...module, lessons };
    });

    setModules(checkUnlock(updated));
  }

  function handleSubmitQuiz(): void {
    if (!selectedModule || selectedModule.quiz.length === 0) return;

    const correct: number = selectedModule.quiz.filter(
      (question) => quizAnswers[question.id] === question.correctIndex
    ).length;

    const score: number = Math.round((correct / selectedModule.quiz.length) * 100);
    const passed: boolean = score >= 70;

    setQuizResult(
      passed
        ? `Passed: ${score}%. Well done.`
        : `Score: ${score}%. You need 70% to pass. Review lessons and retake.`
    );

    if (!passed) return;

    const updated: CourseModule[] = modules.map((module: CourseModule): CourseModule =>
      module.id === selectedModule.id ? { ...module, quizPassed: true } : module
    );

    setModules(checkUnlock(updated));
  }

  function handleSubmitAssignment(): void {
    if (!selectedModule) return;

    if (assignmentText.trim().length < 50) {
      alert("Assignment is too short. Write at least 50 characters.");
      return;
    }

    const updated: CourseModule[] = modules.map((module: CourseModule): CourseModule =>
      module.id === selectedModule.id
        ? { ...module, assignmentSubmitted: true }
        : module
    );

    setModules(checkUnlock(updated));
    alert(
      "Assignment submitted. Next module unlocks automatically when lessons and quiz are also complete."
    );
  }

  function handlePostDiscussion(): void {
    if (!selectedModule || !selectedLesson || discussionText.trim() === "") return;

    const post: DiscussionPost = {
      id: Date.now(),
      lessonKey: `${selectedModule.id}-${selectedLesson.id}`,
      author: "You",
      message: discussionText.trim(),
    };

    setDiscussions([...discussions, post]);
    setDiscussionText("");
  }

  if (selectedModule && selectedLesson) {
    const lessonKey: string = `${selectedModule.id}-${selectedLesson.id}`;

    const lessonDiscussions: DiscussionPost[] = discussions.filter(
      (post: DiscussionPost) => post.lessonKey === lessonKey
    );

    return (
      <section className="course-content">
        <div className="container learn-layout">
          <aside className="learn-sidebar">
            <button className="learn-back" onClick={() => setSelectedModuleId(null)}>
              ← All Modules
            </button>

            <h2>Software Development</h2>
            <p>{progressPercent}% complete</p>

            <div className="learn-progress-track">
              <div
                className="learn-progress-fill"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {modules.map((module: CourseModule) => (
              <div key={module.id} className="learn-sidebar-module">
                <button
                  className="learn-sidebar-title"
                  disabled={module.status === "locked"}
                  onClick={() => handleStart(module.id)}
                >
                  {module.status === "completed"
                    ? "✓ "
                    : module.status === "locked"
                      ? "🔒 "
                      : "▶ "}
                  {module.title}
                </button>

                {module.id === selectedModule.id &&
                  module.lessons.map((lesson: Lesson) => (
                    <button
                      key={lesson.id}
                      className={`learn-sidebar-lesson${
                        lesson.id === selectedLesson.id ? " active" : ""
                      }`}
                      disabled={lesson.status === "locked"}
                      onClick={() => {
                        setSelectedLessonId(lesson.id);
                        setSlideIndex(0);
                      }}
                    >
                      {lesson.status === "completed"
                        ? "✓ "
                        : lesson.status === "locked"
                          ? "🔒 "
                          : "▶ "}
                      {lesson.title}
                    </button>
                  ))}
              </div>
            ))}
          </aside>

          <div className="learn-main">
            <p className="learn-module-meta">{selectedModule.title}</p>
            <h1>{selectedLesson.title}</h1>

            <YouTubePlayer
              videoId={selectedLesson.videoId}
              title={selectedLesson.title}
            />

            <div className="learn-tabs">
              {(["slides", "notes", "discussion", "quiz", "assignment"] as Tab[]).map(
                (tab: Tab) => (
                  <button
                    key={tab}
                    className={activeTab === tab ? "active" : ""}
                    onClick={() => setActiveTab(tab)}
                  >
                    {tab === "slides"
                      ? "Slides"
                      : tab === "notes"
                        ? "Notes"
                        : tab === "discussion"
                          ? `Discussion (${lessonDiscussions.length})`
                          : tab === "quiz"
                            ? `Quiz ${selectedModule.quizPassed ? "✓" : ""}`
                            : `Assignment ${
                                selectedModule.assignmentSubmitted ? "✓" : ""
                              }`}
                  </button>
                )
              )}
            </div>

            {activeTab === "slides" && (
              <div className="learn-panel">
                {selectedLesson.slides.length === 0 ? (
                  <>
                    <h2>Presentation Slides</h2>
                    <div className="learn-slide-placeholder">
                      Slide {slideIndex + 1}: Slides for this video will appear here
                      as images. Student views them inside Machpadaco, no PDF
                      download.
                    </div>
                  </>
                ) : (
                  <>
                    <img
                      className="learn-slide-image"
                      src={selectedLesson.slides[slideIndex]}
                      alt={`Slide ${slideIndex + 1}`}
                    />
                    <p>
                      Slide {slideIndex + 1} of {selectedLesson.slides.length}
                    </p>
                    <div className="learn-lesson-actions">
                      <button
                        className="course-button"
                        disabled={slideIndex === 0}
                        onClick={() => setSlideIndex(slideIndex - 1)}
                      >
                        Previous Slide
                      </button>
                      <button
                        className="course-button"
                        disabled={
                          slideIndex === selectedLesson.slides.length - 1
                        }
                        onClick={() => setSlideIndex(slideIndex + 1)}
                      >
                        Next Slide
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            {activeTab === "notes" && (
              <div className="learn-panel">
                <h2>Lesson Notes</h2>
                <p>{selectedLesson.notes}</p>
              </div>
            )}

            {activeTab === "discussion" && (
              <div className="learn-panel">
                <h2>Lesson Discussion</h2>

                {lessonDiscussions.length === 0 && (
                  <p>No questions yet. Ask the first question for this lesson.</p>
                )}

                {lessonDiscussions.map((post: DiscussionPost) => (
                  <div key={post.id} className="learn-discussion-post">
                    <strong>{post.author}</strong>
                    <p>{post.message}</p>
                  </div>
                ))}

                <textarea
                  className="learn-textarea"
                  value={discussionText}
                  onChange={(event) => setDiscussionText(event.target.value)}
                  placeholder="Ask a question about this lesson..."
                />

                <button className="course-button" onClick={handlePostDiscussion}>
                  Post Question
                </button>
              </div>
            )}

            {activeTab === "quiz" && (
              <div className="learn-panel">
                <h2>Module Quiz</h2>

                {selectedModule.quiz.length === 0 && <p>Quiz coming soon.</p>}

                {selectedModule.quiz.map((question) => (
                  <div key={question.id} className="learn-quiz-question">
                    <p>
                      <strong>{question.question}</strong>
                    </p>

                    {question.options.map(
                      (option: string, optionIndex: number) => (
                        <label key={optionIndex} className="learn-quiz-option">
                          <input
                            type="radio"
                            name={`question-${question.id}`}
                            checked={quizAnswers[question.id] === optionIndex}
                            onChange={() =>
                              setQuizAnswers({
                                ...quizAnswers,
                                [question.id]: optionIndex,
                              })
                            }
                          />
                          {option}
                        </label>
                      )
                    )}
                  </div>
                ))}

                {selectedModule.quiz.length > 0 && (
                  <button className="course-button" onClick={handleSubmitQuiz}>
                    Submit Quiz
                  </button>
                )}

                {quizResult !== "" && (
                  <p>
                    <strong>{quizResult}</strong>
                  </p>
                )}
              </div>
            )}

            {activeTab === "assignment" && (
              <div className="learn-panel">
                <h2>{selectedModule.assignmentTitle}</h2>
                <p>{selectedModule.assignmentPrompt}</p>

                {selectedModule.assignmentSubmitted ? (
                  <p>
                    <strong>✓ Assignment submitted.</strong>
                  </p>
                ) : (
                  <>
                    <textarea
                      className="learn-textarea"
                      value={assignmentText}
                      onChange={(event) => setAssignmentText(event.target.value)}
                      placeholder="Write your assignment answer or paste project link with explanation..."
                    />
                    <button
                      className="course-button"
                      onClick={handleSubmitAssignment}
                    >
                      Submit Assignment
                    </button>
                  </>
                )}
              </div>
            )}

            <div className="learn-lesson-actions">
              <button
                className="course-button"
                disabled={selectedLesson.status === "completed"}
                onClick={handleCompleteLesson}
              >
                {selectedLesson.status === "completed"
                  ? "✓ Lesson Completed"
                  : "Mark Lesson Complete"}
              </button>
            </div>

            <p>
              Unlock next module: Lessons{" "}
              {selectedModule.lessons.every(
                (lesson: Lesson) => lesson.status === "completed"
              )
                ? "✓"
                : "✗"}{" "}
              | Quiz {selectedModule.quizPassed ? "✓" : "✗"} | Assignment{" "}
              {selectedModule.assignmentSubmitted ? "✓" : "✗"}
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="course-hero">
        <div className="container">
          <p className="section-label">Premium Training</p>
          <h1>Software &amp; Web Development</h1>
          <p>
            Build real websites and web applications step by step, from HTML and
            CSS to JavaScript, React, Node.js, and databases.
          </p>
        </div>
      </section>

      <section className="course-content">
        <div className="container">
          <div className="course-introduction">
            <p className="section-label">Course Materials</p>
            <h2>Your Learning Path</h2>
            <p>
              Complete lessons, pass the quiz, and submit assignment to unlock
              next module automatically.
            </p>
          </div>

          <div className="learn-progress">
            <strong>
              {completedModules} of {modules.length} modules completed (
              {progressPercent}%)
            </strong>
            <div className="learn-progress-track">
              <div
                className="learn-progress-fill"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {modules.map((module: CourseModule) => (
            <ModuleCard key={module.id} module={module} onStart={handleStart} />
          ))}

          <section className="course-assignments">
            <p className="section-label">Assignments &amp; Projects</p>
            <h2>Build As You Learn</h2>
            <p>
              Each module includes quiz and assignment. No waiting for approval,
              next module unlocks automatically.
            </p>
          </section>

          <section className="course-support">
            <p className="section-label">Student Support</p>
            <h2>Need Help With Your Training?</h2>
            <p>
              Use lesson Discussion tab, or contact Machpadaco support with your
              module and lesson number.
            </p>
          </section>
        </div>
      </section>
    </>
  );
}

export default App;