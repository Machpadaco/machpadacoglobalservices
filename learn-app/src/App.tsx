import { useCallback, useEffect, useState } from "react";
import ModuleCard from "./components/ModuleCard";
import YouTubePlayer from "./components/YouTubePlayer";
import {
  completeLesson,
  fetchCourseModules,
  fetchDiscussions,
  postDiscussion,
  submitAssignment,
  submitQuiz,
} from "./api/learnApi";
import type { CourseModule, DiscussionPost, Lesson } from "./types/course";

type Tab = "slides" | "notes" | "discussion" | "quiz" | "assignment";

function getCourseSlug(): string {
  const root: HTMLElement | null = document.getElementById("learn-root");
  return root?.dataset.course ?? "software-development";
}

function App() {
  const [modules, setModules] = useState<CourseModule[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const [selectedModuleId, setSelectedModuleId] = useState<number | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>("slides");
  const [slideIndex, setSlideIndex] = useState<number>(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizResult, setQuizResult] = useState<string>("");
  const [assignmentText, setAssignmentText] = useState<string>("");
  const [discussionText, setDiscussionText] = useState<string>("");
  const [discussions, setDiscussions] = useState<DiscussionPost[]>([]);
  const [saving, setSaving] = useState<boolean>(false);

  const loadCourse = useCallback(async (): Promise<void> => {
    const loadedModules: CourseModule[] = await fetchCourseModules(getCourseSlug());
    setModules(loadedModules);
  }, []);

  useEffect(() => {
    loadCourse()
      .catch((loadError: unknown) => {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Failed to load course materials."
        );
      })
      .finally(() => setLoading(false));
  }, [loadCourse]);

  const selectedModule: CourseModule | undefined = modules.find(
    (module: CourseModule) => module.id === selectedModuleId
  );

  const selectedLesson: Lesson | undefined = selectedModule?.lessons.find(
    (lesson: Lesson) => lesson.id === selectedLessonId
  );

  useEffect(() => {
    if (!selectedLesson) {
      setDiscussions([]);
      return;
    }

    fetchDiscussions(selectedLesson.id)
      .then(setDiscussions)
      .catch(() => setDiscussions([]));
  }, [selectedLesson?.id]);

  const completedModules: number = modules.filter(
    (module: CourseModule) => module.status === "completed"
  ).length;

  const progressPercent: number =
    modules.length === 0 ? 0 : Math.round((completedModules / modules.length) * 100);

  function handleStart(moduleId: number): void {
    const module: CourseModule | undefined = modules.find(
      (item: CourseModule) => item.id === moduleId
    );

    setSelectedModuleId(moduleId);
    setSelectedLessonId(module?.lessons[0]?.id ?? null);
    setActiveTab("slides");
    setSlideIndex(0);
    setQuizResult("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleCompleteLesson(): Promise<void> {
    if (!selectedLesson || saving) return;

    try {
      setSaving(true);
      await completeLesson(selectedLesson.id);
      await loadCourse();
    } catch (saveError: unknown) {
      alert(saveError instanceof Error ? saveError.message : "Failed to save progress");
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmitQuiz(): Promise<void> {
    if (!selectedModule || saving) return;

    try {
      setSaving(true);
      const result: { score: number; passed: boolean } = await submitQuiz(
        selectedModule.id,
        quizAnswers
      );

      setQuizResult(
        result.passed
          ? `Passed: ${result.score}%. Well done.`
          : `Score: ${result.score}%. You need 70% to pass. Review lessons and retake.`
      );

      await loadCourse();
    } catch (saveError: unknown) {
      alert(saveError instanceof Error ? saveError.message : "Failed to submit quiz");
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmitAssignment(): Promise<void> {
    if (!selectedModule || saving) return;

    if (assignmentText.trim().length < 50) {
      alert("Assignment is too short. Write at least 50 characters.");
      return;
    }

    try {
      setSaving(true);
      await submitAssignment(selectedModule.id, assignmentText.trim());
      await loadCourse();
      alert(
        "Assignment submitted. Next module unlocks automatically when lessons and quiz are also complete."
      );
    } catch (saveError: unknown) {
      alert(
        saveError instanceof Error ? saveError.message : "Failed to submit assignment"
      );
    } finally {
      setSaving(false);
    }
  }

  async function handlePostDiscussion(): Promise<void> {
    if (!selectedLesson || discussionText.trim() === "" || saving) return;

    try {
      setSaving(true);
      const post: DiscussionPost = await postDiscussion(
        selectedLesson.id,
        discussionText.trim()
      );
      setDiscussions([...discussions, post]);
      setDiscussionText("");
    } catch (saveError: unknown) {
      alert(
        saveError instanceof Error ? saveError.message : "Failed to post discussion"
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <section className="course-content">
        <div className="container">
          <p>Loading course materials...</p>
        </div>
      </section>
    );
  }

  if (error !== "") {
    return (
      <section className="course-content">
        <div className="container">
          <div className="course-access-denied">
            <h2>Course Materials Could Not Load</h2>
            <p>{error}</p>
            <p>Please refresh the page. If it continues, contact Machpadaco support.</p>
          </div>
        </div>
      </section>
    );
  }

  if (selectedModule && selectedLesson) {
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
                          ? `Discussion (${discussions.length})`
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
                        disabled={slideIndex === selectedLesson.slides.length - 1}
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

                {discussions.length === 0 && (
                  <p>No questions yet. Ask the first question for this lesson.</p>
                )}

                {discussions.map((post: DiscussionPost) => (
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

                <button
                  className="course-button"
                  disabled={saving}
                  onClick={handlePostDiscussion}
                >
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

                    {question.options.map((option: string, optionIndex: number) => (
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
                    ))}
                  </div>
                ))}

                {selectedModule.quiz.length > 0 && (
                  <button
                    className="course-button"
                    disabled={saving}
                    onClick={handleSubmitQuiz}
                  >
                    Submit Quiz
                  </button>
                )}

                {quizResult !== "" && (
                  <p>
                    <strong>{quizResult}</strong>
                  </p>
                )}

                {selectedModule.quizPassed && quizResult === "" && (
                  <p>
                    <strong>✓ Quiz already passed.</strong>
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
                      disabled={saving}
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
                disabled={selectedLesson.status === "completed" || saving}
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